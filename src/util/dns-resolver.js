'use strict'

const { default: got } = require('got')
const Tangerine = require('tangerine')

const redactError = require('./redact-error')

const client = got.extend({
  responseType: 'buffer',
  decompress: false,
  retry: { limit: 0 }
})

const toBuffer = ({ buffer, byteOffset, byteLength }) =>
  Buffer.from(buffer, byteOffset, byteLength)

const rethrowRedacted = error => {
  throw redactError(error)
}

const request = async (url, options) => {
  const { statusCode, headers, body } = await client(url, options).catch(
    rethrowRedacted
  )
  return { statusCode, headers, body: toBuffer(body) }
}

module.exports = ({ DNS_TIMEOUT, DNS_SERVERS }) =>
  new Tangerine(
    {
      cache: false,
      timeout: DNS_TIMEOUT,
      servers: DNS_SERVERS
    },
    request
  )
