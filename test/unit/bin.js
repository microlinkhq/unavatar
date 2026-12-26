'use strict'

const { default: test } = require('ava')
const { execFile } = require('child_process')
const http = require('http')
const path = require('path')

const ROOT = path.resolve(__dirname, '../..')

const respondJson = (res, statusCode, body) => {
  res.writeHead(statusCode, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

const ROUTES = {
  '/ping': (req, res) => respondJson(res, 200, 'pong'),
  '/x/found': (req, res) =>
    respondJson(res, 200, { url: `http://${req.headers.host}/avatar.png` }),
  '/x/gone': (req, res) =>
    respondJson(res, 200, { url: `http://${req.headers.host}/gone.png` }),
  '/x/limited': (req, res) => respondJson(res, 429, { code: 'ERATE' }),
  '/avatar.png': (req, res) => res.end(Buffer.from('89504e47', 'hex')),
  '/x/hostile': (req, res) =>
    respondJson(res, 200, { url: `http://${req.headers.host}/hostile.png` }),
  '/x/hostile-json': (req, res) =>
    respondJson(res, 200, {
      url: `http://${req.headers.host}/hostile.json`
    }),
  '/hostile.png': (req, res) => {
    res.statusCode = 404
    res.setHeader('x-hostile', 'g\u009bh')
    res.end('a\tb\r\nc\rd\u001b[31me\u009bf')
  },
  '/hostile.json': (req, res) => respondJson(res, 404, { reason: 'a\u009bb' }),
  '/x/hostile-answer': (req, res) =>
    respondJson(res, 429, { reason: 'a\u009bb' }),
  '/x/hostile-url': (req, res) =>
    respondJson(res, 200, {
      url: `http://${req.headers.host}/avatar.png?q=a\u009bb`
    }),
  '/gone.png': (req, res) => {
    res.statusCode = 404
    res.end('image is gone')
  }
}

const runServer = async (t, routes = ROUTES) => {
  const requests = []
  const server = http.createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost')
    requests.push({ pathname, apiKey: req.headers['x-api-key'] })
    routes[pathname](req, res)
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.teardown(() => server.close())
  return { requests, baseUrl: `http://127.0.0.1:${server.address().port}` }
}

const runCli = (baseUrl, ...args) =>
  new Promise(resolve => {
    const script = `require('./bin')({ baseUrl: '${baseUrl}' })`
    const env = { ...process.env, TERM_PROGRAM: '', UNAVATAR_API_KEY: '' }
    execFile(
      process.execPath,
      ['-e', script, '--', 'unavatar', ...args],
      { cwd: ROOT, env },
      (error, stdout, stderr) => resolve({ code: error?.code ?? 0, stderr })
    )
  })

test('ping prints the answer of the api', async t => {
  const { baseUrl } = await runServer(t)
  const { code, stderr } = await runCli(baseUrl, 'ping')
  t.is(code, 0)
  t.regex(stderr, /pong/)
  t.regex(stderr, /HTTP\/1\.1 200 OK/)
  t.regex(stderr, /TTFB: \d+ms/)
})

test('an avatar is downloaded and its url printed', async t => {
  const { baseUrl, requests } = await runServer(t)
  const { code, stderr } = await runCli(baseUrl, 'x/found', '--apiKey=sk_1')
  t.is(code, 0)
  t.true(stderr.includes(`output: ${baseUrl}/avatar.png`))
  t.deepEqual(requests, [
    { pathname: '/x/found', apiKey: 'sk_1' },
    { pathname: '/avatar.png', apiKey: undefined }
  ])
})

test('a failed answer prints its json body and exits with an error', async t => {
  const { baseUrl } = await runServer(t)
  const { code, stderr } = await runCli(baseUrl, 'x/limited', '--apiKey=sk_1')
  t.is(code, 1)
  t.regex(stderr, /"code": "ERATE"/)
  t.regex(stderr, /HTTP\/1\.1 429 Too Many Requests/)
})

for (const [name, start] of [
  ['refused', async t => ({ baseUrl: 'http://127.0.0.1:1' })],
  ['answered with a failure', runServer]
]) {
  test(`a request ${name} does not print the api key`, async t => {
    const { baseUrl } = await start(t)
    const { code, stderr } = await runCli(
      baseUrl,
      'x/limited',
      '--apiKey=S3CR3T',
      '-H',
      'authorization: S3CR3T'
    )
    t.is(code, 1)
    t.regex(stderr, /Duration/)
    t.notRegex(stderr, /S3CR3T/)
  })
}

test('an image that cannot be downloaded prints its answer as text', async t => {
  const { baseUrl } = await runServer(t)
  const { code, stderr } = await runCli(baseUrl, 'x/gone')
  t.is(code, 1)
  t.regex(stderr, /image is gone/)
})

test('a failed download cannot send control characters to the terminal', async t => {
  const { baseUrl } = await runServer(t)
  const { code, stderr } = await runCli(baseUrl, 'x/hostile')
  t.is(code, 1)
  t.true(stderr.includes('a\tb\r\nc\\x0dd\\x1b[31me\\x9bf'), stderr)
  t.true(stderr.includes('\\x9bh'), stderr)
})

test('a failed download answering json is escaped too', async t => {
  const { baseUrl } = await runServer(t)
  const { stderr } = await runCli(baseUrl, 'x/hostile-json')
  t.true(stderr.includes('"reason": "a\\x9bb"'), stderr)
})

test('a failed answer of the api is escaped too', async t => {
  const { baseUrl } = await runServer(t)
  const { stderr } = await runCli(baseUrl, 'x/hostile-answer')
  t.true(stderr.includes('"reason": "a\\x9bb"'), stderr)
})

test('the avatar url is printed without control characters', async t => {
  const { baseUrl } = await runServer(t)
  const { code, stderr } = await runCli(baseUrl, 'x/hostile-url')
  t.is(code, 0)
  t.true(stderr.includes(`output: ${baseUrl}/avatar.png?q=a\\x9bb`), stderr)
  t.false(stderr.includes('\u009b'))
})

test('a ping answering text is printed without control characters', async t => {
  const { baseUrl } = await runServer(t, {
    '/ping': (req, res) => respondJson(res, 200, 'po\u009bng')
  })
  const { stderr } = await runCli(baseUrl, 'ping')
  t.true(stderr.includes('po\\x9bng'), stderr)
})
