'use strict'

const { default: test } = require('ava')
const http = require('http')

const createDnsResolver = require('../../../src/util/dns-resolver')

const HEADER_LENGTH = 12
const TYPE_AND_CLASS_LENGTH = 4

const RESPONSE_HEADER = Buffer.from('81800001000100000000', 'hex')
const ANSWER_FOR_THE_QUESTION = Buffer.from('c00c000100010000003c0004', 'hex')

const queryOf = ({ url }) =>
  Buffer.from(
    new URL(url, 'http://localhost').searchParams.get('dns'),
    'base64url'
  )

const answerWith = (query, address) => {
  const id = query.subarray(0, 2)
  const nameEnd = query.indexOf(0, HEADER_LENGTH) + 1
  const question = query.subarray(
    HEADER_LENGTH,
    nameEnd + TYPE_AND_CLASS_LENGTH
  )
  const data = Buffer.from(address.split('.').map(Number))
  return Buffer.concat([
    id,
    RESPONSE_HEADER,
    question,
    ANSWER_FOR_THE_QUESTION,
    data
  ])
}

const runNameserver = async (t, handler) => {
  const server = http.createServer(handler)
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.teardown(() => {
    server.closeAllConnections()
    server.close()
  })
  return `127.0.0.1:${server.address().port}`
}

const resolveThrough = (servers, { DNS_TIMEOUT = 5000 } = {}) => {
  const resolver = createDnsResolver({ DNS_TIMEOUT, DNS_SERVERS: servers })
  resolver.options.protocol = 'http'
  return resolver.resolve4('resolved.test')
}

const respondAddress = address => (req, res) => {
  res.setHeader('content-type', 'application/dns-message')
  res.end(answerWith(queryOf(req), address))
}

test('a name resolves through the body of the resolver client', async t => {
  const nameserver = await runNameserver(t, respondAddress('1.2.3.4'))
  t.deepEqual(await resolveThrough([nameserver]), ['1.2.3.4'])
})

test('a nameserver that fails is asked once, then the next one answers', async t => {
  let asked = 0
  const failing = await runNameserver(t, (req, res) => {
    asked++
    res.statusCode = 503
    res.end()
  })
  const working = await runNameserver(t, respondAddress('1.2.3.4'))

  t.deepEqual(await resolveThrough([failing, working]), ['1.2.3.4'])
  t.is(asked, 1)
})

test('a nameserver that never answers is given up on, and its request is closed', async t => {
  const { promise: closed, resolve } = Promise.withResolvers()
  const nameserver = await runNameserver(t, req => req.on('close', resolve))

  const error = await t.throwsAsync(
    resolveThrough([nameserver], { DNS_TIMEOUT: 100 })
  )

  t.is(error.code, 'ETIMEOUT')
  await t.notThrowsAsync(closed)
})
