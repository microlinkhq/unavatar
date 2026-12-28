'use strict'

const sinon = require('sinon')
const { default: test } = require('ava')

const { NOT_FOUND } = require('../../../src/util/html-provider')

const PROVIDER_URL = 'https://api.example.com/users/kikobeats'
const AVATAR_URL = 'https://cdn.example.com/kikobeats.png'

const createProvider = ({
  response,
  onFetch,
  getter,
  isBlocked,
  gotOpts
} = {}) => {
  const got = sinon
    .stub()
    .resolves(response ?? { statusCode: 200, body: { avatar: AVATAR_URL } })
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000,
    onFetch
  })
  const provider = createApiProvider({
    name: 'test-provider',
    url: () => PROVIDER_URL,
    getter: getter ?? (({ body }) => body?.avatar),
    isBlocked,
    gotOpts
  })
  return { provider, got }
}

const context = { req: { query: {} }, res: { setHeader: () => {} } }

const captureAttempt = () => {
  const calls = []
  const onFetch = async ({ attempt, ...rest }) => {
    calls.push(rest)
    try {
      return { value: await attempt() }
    } catch (error) {
      return { error }
    }
  }
  return { onFetch, calls }
}

test('returns the avatar the getter reads from the JSON body', async t => {
  const { provider, got } = createProvider()

  t.is(await provider('kikobeats', context), AVATAR_URL)

  const [url, opts] = got.firstCall.args
  t.is(url, PROVIDER_URL)
  t.is(opts.responseType, 'json')
  t.false(opts.throwHttpErrors)
  t.deepEqual(opts.timeout, { request: 8000 })
})

test('a 404 resolves to undefined without calling the getter', async t => {
  const getter = sinon.stub().returns(AVATAR_URL)
  const { provider } = createProvider({
    response: { statusCode: 404, body: {} },
    getter
  })

  t.is(await provider('missing', context), undefined)
  t.false(getter.called)
})

test('a getter NOT_FOUND resolves to undefined', async t => {
  const { provider } = createProvider({ getter: () => NOT_FOUND })

  t.is(await provider('no-avatar', context), undefined)
})

test('a getter NOT_FOUND is returned to onFetch, so no proxy tier is spent', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createProvider({ getter: () => NOT_FOUND, onFetch })

  const { value, error } = await provider('no-avatar', context)

  t.is(error, undefined)
  t.is(value, NOT_FOUND)
})

test('an empty string from the getter is an empty result, retried by onFetch', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createProvider({ getter: () => '', onFetch })

  const { error } = await provider('kikobeats', context)

  t.false(error.blocked)
  t.is(error.code, 'empty_getter_result')
})

for (const statusCode of [403, 429]) {
  test(`a ${statusCode} is a block, retried by onFetch`, async t => {
    const { onFetch } = captureAttempt()
    const { provider } = createProvider({
      response: { statusCode, body: {} },
      onFetch
    })

    const { error } = await provider('kikobeats', context)

    t.true(error.blocked)
    t.is(error.statusCode, statusCode)
    t.is(error.provider, 'test-provider')
  })
}

test('isBlocked flags blocks the upstream answers with a 200', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createProvider({
    response: { statusCode: 200, body: { error: { code: 40352 } } },
    isBlocked: ({ body }) => body?.error?.code === 40352,
    getter: () => AVATAR_URL,
    onFetch
  })

  const { error } = await provider('kikobeats', context)

  t.true(error.blocked)
})

test('an unrecognized response is an empty result, retried by onFetch', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createProvider({ getter: () => undefined, onFetch })

  const { error } = await provider('kikobeats', context)

  t.false(error.blocked)
  t.is(error.code, 'empty_getter_result')
})

test('a missing account is NOT_FOUND to onFetch, so no proxy tier is spent', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createProvider({
    response: { statusCode: 404, body: {} },
    onFetch
  })

  const { value } = await provider('missing', context)

  t.is(value, NOT_FOUND)
})

test('onFetch receives the request context, provider name, url and kind', async t => {
  const { onFetch, calls } = captureAttempt()
  const { provider } = createProvider({ onFetch })

  await provider('kikobeats', context)

  t.is(calls[0].provider, 'test-provider')
  t.is(calls[0].providerUrl, PROVIDER_URL)
  t.is(calls[0].kind, 'api')
  t.is(calls[0].req, context.req)
  t.is(calls[0].res, context.res)
})

test('onFetch returning NOT_FOUND resolves to undefined', async t => {
  const { provider } = createProvider({ onFetch: async () => NOT_FOUND })

  t.is(await provider('missing', context), undefined)
})

test('a proxy tier passes its agent and timeout to the request', async t => {
  const agent = { https: {} }
  const onFetch = ({ attempt }) =>
    attempt({ tier: 'residential', gotOpts: { agent, timeout: 22000 } })
  const { provider, got } = createProvider({ onFetch })

  t.is(await provider('kikobeats', context), AVATAR_URL)

  const [, opts] = got.firstCall.args
  t.is(opts.agent, agent)
  t.deepEqual(opts.timeout, { request: 22000 })
})

test('a request can leave out the gotOpts of the attempt, keeping those of the provider', async t => {
  const got = sinon.stub().resolves({ statusCode: 200, body: {} })
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000,
    onFetch: ({ attempt }) =>
      attempt({
        gotOpts: {
          timeout: 500,
          agent: 'proxy',
          hooks: { beforeRequest: [() => {}] }
        }
      })
  })
  const provider = createApiProvider({
    name: 'test-provider',
    url: () => PROVIDER_URL,
    gotOpts: () => ({ headers: { 'x-provider': 'yes' } }),
    resolve: async ({ providerUrl, request }) => {
      await request(providerUrl, undefined, { skipTierGotOpts: true })
      return AVATAR_URL
    }
  })

  await provider('kikobeats', context)

  const [, opts] = got.firstCall.args
  t.deepEqual(opts.timeout, { request: 8000 })
  t.is(opts.agent, undefined)
  t.is(opts.hooks?.beforeRequest, undefined)
  t.is(opts.headers['x-provider'], 'yes')
})

test('provider gotOpts are merged into every request', async t => {
  const { provider, got } = createProvider({
    gotOpts: () => ({ headers: { 'user-agent': 'desktop' } })
  })

  await provider('kikobeats', context)

  t.is(got.firstCall.args[1].headers['user-agent'], 'desktop')
})

test('without onFetch a block resolves to undefined, as before', async t => {
  const { provider } = createProvider({
    response: { statusCode: 403, body: {} }
  })

  t.is(await provider('kikobeats', context), undefined)
})

test('got never retries on its own, so the hook decides every escalation', async t => {
  const { provider, got } = createProvider()

  await provider('kikobeats', context)

  t.deepEqual(got.firstCall.args[1].retry, { limit: 0 })
})

test('a 200 that is not JSON is a block, retried by onFetch', async t => {
  const parseError = Object.assign(new Error('Unexpected token <'), {
    code: 'ERR_BODY_PARSE_FAILURE',
    response: { statusCode: 200 }
  })
  const got = sinon.stub().rejects(parseError)
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000,
    onFetch: async ({ attempt }) => attempt().catch(error => ({ error }))
  })
  const provider = createApiProvider({
    name: 'test-provider',
    url: () => PROVIDER_URL,
    getter: ({ body }) => body?.avatar
  })

  const { error } = await provider('kikobeats', context)

  t.true(error.blocked)
  t.is(error.statusCode, 200)
  t.is(error.provider, 'test-provider')
})

test('without onFetch a network error propagates instead of reading as not found', async t => {
  const networkError = Object.assign(new Error('getaddrinfo ENOTFOUND'), {
    code: 'ENOTFOUND'
  })
  const got = sinon.stub().rejects(networkError)
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000
  })
  const provider = createApiProvider({
    name: 'test-provider',
    url: () => PROVIDER_URL,
    getter: ({ body }) => body?.avatar
  })

  const error = await t.throwsAsync(provider('kikobeats', context))

  t.is(error.code, 'ENOTFOUND')
})

test('without onFetch an unrecognized response resolves to undefined', async t => {
  const { provider } = createProvider({ getter: () => undefined })

  t.is(await provider('kikobeats', context), undefined)
})

test('getUrl exposes the url builder', t => {
  const { provider } = createProvider()

  t.is(provider.getUrl('kikobeats'), PROVIDER_URL)
})

for (const statusCode of [400, 500, 502, 503]) {
  test(`a ${statusCode} never reaches the getter and is retried by onFetch`, async t => {
    const getter = sinon.stub().returns(NOT_FOUND)
    const { onFetch } = captureAttempt()
    const { provider } = createProvider({
      response: { statusCode, body: '<html>error</html>' },
      getter,
      onFetch
    })

    const { error } = await provider('kikobeats', context)

    t.false(getter.called)
    t.false(error.blocked)
    t.is(error.code, 'upstream_error')
    t.is(error.statusCode, statusCode)
  })
}

test('provider gotOpts cannot undo the json, no-throw and no-retry contract', async t => {
  const { provider, got } = createProvider({
    gotOpts: () => ({
      responseType: 'text',
      throwHttpErrors: true,
      retry: { limit: 5 }
    })
  })

  await provider('kikobeats', context)

  const opts = got.firstCall.args[1]
  t.is(opts.responseType, 'json')
  t.false(opts.throwHttpErrors)
  t.deepEqual(opts.retry, { limit: 0 })
})

test('with the real got, response bodies are classified by status and shape', async t => {
  const http = require('http')
  const routes = {
    '/html-200': [200, 'text/html', '<html>challenge</html>'],
    '/html-403': [403, 'text/html', '<html>HTTP_FORBIDDEN</html>'],
    '/html-404': [404, 'text/html', '<html>Not found</html>'],
    '/html-502': [502, 'text/html', '<html>Bad Gateway</html>'],
    '/json-200': [
      200,
      'application/json',
      JSON.stringify({ avatar: AVATAR_URL })
    ]
  }
  const server = http.createServer((req, res) => {
    const [statusCode, type, body] = routes[req.url]
    res.writeHead(statusCode, { 'content-type': type })
    res.end(body)
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.teardown(() => server.close())
  const origin = `http://127.0.0.1:${server.address().port}`

  const got = require('got').default.extend({ dnsCache: false })
  const outcomes = {}
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 5000,
    onFetch: async ({ attempt, providerUrl }) => {
      try {
        outcomes[providerUrl] = await attempt()
      } catch (error) {
        outcomes[providerUrl] = error.code
      }
    }
  })

  for (const path of Object.keys(routes)) {
    await createApiProvider({
      name: 'local',
      url: () => origin + path,
      getter: ({ body }) => body?.avatar
    })('input', context)
  }

  t.is(outcomes[origin + '/html-200'], 'blocked')
  t.is(outcomes[origin + '/html-403'], 'blocked')
  t.is(outcomes[origin + '/html-404'], NOT_FOUND)
  t.is(outcomes[origin + '/html-502'], 'upstream_error')
  t.is(outcomes[origin + '/json-200'], AVATAR_URL)
})

const createResolveProvider = ({
  responses,
  resolve,
  url = () => PROVIDER_URL,
  onFetch,
  gotOpts
}) => {
  const got = sinon.stub()
  responses.forEach((response, index) => got.onCall(index).resolves(response))
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000,
    onFetch
  })
  return {
    provider: createApiProvider({
      name: 'test-provider',
      url,
      resolve,
      gotOpts
    }),
    got
  }
}

const LOOKUP_URL = 'https://ids.example.com/lookup'
const AVATAR_API_URL = 'https://avatars.example.com/users/42'

const resolveInTwoRequests = async ({ request }) => {
  const { body: lookup } = await request(LOOKUP_URL, {
    method: 'POST',
    json: { username: 'kikobeats' }
  })
  const { body: avatar } = await request(`${AVATAR_API_URL}?id=${lookup.id}`)
  return avatar.url
}

test('resolve runs every request of a lookup through the attempt tier', async t => {
  const agent = { https: {} }
  const { provider, got } = createResolveProvider({
    responses: [
      { statusCode: 200, body: { id: 42 } },
      { statusCode: 200, body: { url: AVATAR_URL } }
    ],
    resolve: resolveInTwoRequests,
    onFetch: ({ attempt }) =>
      attempt({ tier: 'datacenter', gotOpts: { agent, timeout: 4000 } })
  })

  t.is(await provider('kikobeats', context), AVATAR_URL)
  t.is(got.callCount, 2)
  t.is(got.firstCall.args[0], LOOKUP_URL)
  t.is(got.firstCall.args[1].method, 'POST')
  t.deepEqual(got.firstCall.args[1].json, { username: 'kikobeats' })
  for (const call of got.getCalls()) {
    t.is(call.args[1].agent, agent)
    t.deepEqual(call.args[1].timeout, { request: 4000 })
    t.is(call.args[1].responseType, 'json')
    t.false(call.args[1].throwHttpErrors)
  }
})

test('resolve reports a block on any request of the lookup', async t => {
  const { onFetch, calls } = captureAttempt()
  const { provider } = createResolveProvider({
    responses: [
      { statusCode: 200, body: { id: 42 } },
      { statusCode: 429, body: { message: 'slow down' } }
    ],
    resolve: resolveInTwoRequests,
    onFetch
  })

  const result = await provider('kikobeats', context)
  t.true(result.error.blocked)
  t.is(result.error.statusCode, 429)
  t.is(calls.length, 1)
})

test('resolve reports a non-JSON challenge page as a block', async t => {
  const { onFetch } = captureAttempt()
  const parseFailure = Object.assign(new Error('Unexpected token <'), {
    code: 'ERR_BODY_PARSE_FAILURE',
    response: { statusCode: 200 }
  })
  const got = sinon.stub().rejects(parseFailure)
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000,
    onFetch
  })
  const provider = createApiProvider({
    name: 'test-provider',
    url: () => PROVIDER_URL,
    resolve: resolveInTwoRequests
  })

  const result = await provider('kikobeats', context)
  t.true(result.error.blocked)
})

test('resolve can return NOT_FOUND so a missing user is never retried through a proxy', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createResolveProvider({
    responses: [{ statusCode: 200, body: { data: [] } }],
    resolve: async ({ request }) => {
      const { body } = await request(LOOKUP_URL)
      return body.data[0]?.id ?? NOT_FOUND
    },
    onFetch
  })

  t.is((await provider('ghost', context)).value, NOT_FOUND)
})

test('resolve passes per-request options over the provider defaults and merges headers', async t => {
  const { provider, got } = createResolveProvider({
    responses: [
      { statusCode: 302, headers: { location: AVATAR_URL }, body: '' }
    ],
    gotOpts: () => ({
      headers: { accept: 'application/json', 'x-provider': 'yes' }
    }),
    resolve: async ({ providerUrl, request }) => {
      const { headers } = await request(providerUrl, {
        method: 'HEAD',
        responseType: 'text',
        followRedirect: false,
        headers: { accept: '*/*' }
      })
      return headers.location
    }
  })

  t.is(await provider('kikobeats'), AVATAR_URL)
  const opts = got.firstCall.args[1]
  t.is(opts.method, 'HEAD')
  t.is(opts.responseType, 'text')
  t.false(opts.followRedirect)
  t.deepEqual(opts.headers, { accept: '*/*', 'x-provider': 'yes' })
})

test('a url that resolves to nothing skips the lookup without a request', async t => {
  const { provider, got } = createResolveProvider({
    responses: [],
    url: () => undefined,
    resolve: resolveInTwoRequests,
    onFetch: () => t.fail('onFetch must not run without a provider url')
  })

  t.is(await provider('not a valid input', context), undefined)
  t.is(got.callCount, 0)
})

test('url receives the request context, so a lookup step can run through onFetch too', async t => {
  let seen
  const { provider } = createResolveProvider({
    responses: [{ statusCode: 200, body: { url: AVATAR_URL } }],
    url: (input, ctx) => {
      seen = ctx
      return PROVIDER_URL
    },
    resolve: async ({ providerUrl, request }) =>
      (await request(providerUrl)).body.url
  })

  t.is(await provider('kikobeats', context), AVATAR_URL)
  t.is(seen, context)
})

test('request exposes the tier it is bound to, so caches can keep tiers apart', async t => {
  const tiers = []
  const { provider } = createResolveProvider({
    responses: [{ statusCode: 200, body: { url: AVATAR_URL } }],
    resolve: async ({ providerUrl, request }) => {
      tiers.push(request.tier)
      return (await request(providerUrl)).body.url
    },
    onFetch: ({ attempt }) =>
      attempt({ tier: 'residential', gotOpts: { agent: {} } })
  })

  t.is(await provider('kikobeats', context), AVATAR_URL)
  t.deepEqual(tiers, ['residential'])
})

const ANUBIS_CHALLENGE =
  '<!doctype html><html><head><title>Making sure you&#39;re not a bot!</title><script id="anubis_challenge" type="application/json">{"challenge":"x"}</script></head><body></body></html>'

test('a 200 challenge page read as text is reported as blocked', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createResolveProvider({
    responses: [
      {
        statusCode: 200,
        headers: { 'content-type': 'text/html' },
        body: ANUBIS_CHALLENGE
      }
    ],
    resolve: async ({ providerUrl, request }) => {
      await request(providerUrl, { responseType: 'text' })
      return NOT_FOUND
    },
    onFetch
  })

  const result = await provider('kikobeats', context)
  t.true(result.error.blocked)
})

test('a 200 with a cf-mitigated challenge header is reported as blocked', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createResolveProvider({
    responses: [
      {
        statusCode: 200,
        headers: { 'cf-mitigated': 'challenge' },
        body: '<html></html>'
      }
    ],
    resolve: async ({ providerUrl, request }) => {
      await request(providerUrl, { responseType: 'text' })
      return NOT_FOUND
    },
    onFetch
  })

  t.true((await provider('kikobeats', context)).error.blocked)
})

test('a plain HTML page read as text reaches the resolver', async t => {
  const { provider } = createResolveProvider({
    responses: [
      {
        statusCode: 200,
        headers: {},
        body: '<!doctype html><html><body>Welcome</body></html>'
      }
    ],
    resolve: async ({ providerUrl, request }) => {
      const { body } = await request(providerUrl, { responseType: 'text' })
      return body.includes('Welcome') ? AVATAR_URL : undefined
    }
  })

  t.is(await provider('kikobeats'), AVATAR_URL)
})

test('per-request options can never undo the tier agent or its timeout', async t => {
  const agent = { https: {} }
  const { provider, got } = createResolveProvider({
    responses: [{ statusCode: 200, body: { url: AVATAR_URL } }],
    resolve: async ({ providerUrl, request }) =>
      (
        await request(providerUrl, {
          agent: undefined,
          timeout: { request: 1 }
        })
      ).body.url,
    onFetch: ({ attempt }) =>
      attempt({ tier: 'datacenter', gotOpts: { agent, timeout: 4000 } })
  })

  t.is(await provider('kikobeats', context), AVATAR_URL)
  t.is(got.firstCall.args[1].agent, agent)
  t.deepEqual(got.firstCall.args[1].timeout, { request: 4000 })
})

test('an authenticated attempt verifies the certificate, whatever the provider asks', async t => {
  const { provider, got } = createProvider({
    gotOpts: () => ({ https: { rejectUnauthorized: false } }),
    onFetch: ({ attempt }) => attempt({ isAuthenticated: true })
  })

  await provider('kikobeats', context)

  t.deepEqual(got.firstCall.args[1].https, { rejectUnauthorized: true })
})

test('an anonymous attempt keeps the certificate setting of the provider', async t => {
  const { provider, got } = createProvider({
    gotOpts: () => ({ https: { rejectUnauthorized: false } })
  })

  await provider('kikobeats', context)

  t.deepEqual(got.firstCall.args[1].https, { rejectUnauthorized: false })
})

test('a 410 Gone is a definitive miss, never retried through a proxy', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createProvider({
    response: { statusCode: 410, body: { message: 'gone' } },
    onFetch
  })

  t.is((await provider('closed-account', context)).value, NOT_FOUND)
})

test('a JSON body read as text is never scanned as a challenge, so user content cannot block a lookup', async t => {
  const profile = JSON.stringify({
    id: '1',
    note: 'Formerly on the Sucuri Website Firewall team; we load captcha-delivery.com',
    avatar: AVATAR_URL
  })
  const { provider } = createResolveProvider({
    responses: [
      {
        statusCode: 200,
        headers: { 'content-type': 'application/json' },
        body: profile
      }
    ],
    resolve: async ({ providerUrl, request }) =>
      JSON.parse((await request(providerUrl, { responseType: 'text' })).body)
        .avatar
  })

  t.is(await provider('alice'), AVATAR_URL)
})

test('a username that looks like an antibot vendor is never read as a challenge', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createResolveProvider({
    url: () => 'https://social.example/api/v1/accounts/lookup?acct=funcaptcha',
    responses: [
      { statusCode: 404, headers: {}, body: '<html>Not found</html>' }
    ],
    resolve: async ({ providerUrl, request }) => {
      const { statusCode } = await request(providerUrl, {
        responseType: 'text'
      })
      return statusCode === 404 ? NOT_FOUND : undefined
    },
    onFetch
  })

  t.is((await provider('funcaptcha', context)).value, NOT_FOUND)
})

test('a challenge page that starts like JSON is still reported as blocked', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createResolveProvider({
    responses: [
      {
        statusCode: 200,
        headers: { 'cf-mitigated': 'challenge' },
        body: '[challenge] <html></html>'
      }
    ],
    resolve: async ({ providerUrl, request }) => {
      await request(providerUrl, { responseType: 'text' })
      return NOT_FOUND
    },
    onFetch
  })

  t.true((await provider('kikobeats', context)).error.blocked)
})

test('per-request options cannot turn retries, thrown HTTP errors, body-only or stream responses back on', async t => {
  const { provider, got } = createResolveProvider({
    responses: [{ statusCode: 200, body: { url: AVATAR_URL } }],
    resolve: async ({ providerUrl, request }) =>
      (
        await request(providerUrl, {
          retry: { limit: 5 },
          throwHttpErrors: true,
          resolveBodyOnly: true,
          isStream: true,
          responseType: 'text'
        })
      ).body.url
  })

  await provider('kikobeats')
  const opts = got.firstCall.args[1]
  t.deepEqual(opts.retry, { limit: 0 })
  t.false(opts.throwHttpErrors)
  t.false(opts.resolveBodyOnly)
  t.false(opts.isStream)
  t.is(opts.responseType, 'text')
})

test('a JSON body with a byte-order mark is still JSON, in text and in JSON mode', async t => {
  const profile = `\uFEFF${JSON.stringify({
    note: 'We moved off Cloudflare Turnstile and captcha-delivery.com',
    avatar: AVATAR_URL
  })}`
  const { provider, got } = createResolveProvider({
    responses: [
      {
        statusCode: 200,
        headers: { 'content-type': 'application/json' },
        body: profile
      }
    ],
    resolve: async ({ providerUrl, request }) => {
      const { body } = await request(providerUrl, { responseType: 'text' })
      return body.includes(AVATAR_URL) ? AVATAR_URL : undefined
    }
  })

  t.is(await provider('alice'), AVATAR_URL)
  t.deepEqual(got.firstCall.args[1].parseJson('\uFEFF{"id":1}'), { id: 1 })
})

test('a challenge header on an empty body, as a HEAD request gets, is reported as blocked', async t => {
  const { onFetch } = captureAttempt()
  const { provider } = createResolveProvider({
    responses: [
      { statusCode: 200, headers: { 'cf-mitigated': 'challenge' }, body: '' }
    ],
    resolve: async ({ providerUrl, request }) => {
      await request(providerUrl, { method: 'HEAD', responseType: 'text' })
      return undefined
    },
    onFetch
  })

  t.true((await provider('kikobeats', context)).error.blocked)
})

test('an empty body without challenge evidence reaches the resolver', async t => {
  const { provider } = createResolveProvider({
    responses: [
      { statusCode: 302, headers: { location: AVATAR_URL }, body: '' }
    ],
    resolve: async ({ providerUrl, request }) =>
      (await request(providerUrl, { method: 'HEAD', responseType: 'text' }))
        .headers.location
  })

  t.is(await provider('kikobeats'), AVATAR_URL)
})

test('a tier adds its got hooks after the provider and request hooks, never in place of them', async t => {
  const providerHook = response => response
  const requestHook = response => response
  const tierHook = response => response
  const got = sinon
    .stub()
    .resolves({ statusCode: 200, body: { url: AVATAR_URL } })
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000,
    onFetch: ({ attempt }) =>
      attempt({
        tier: 'datacenter',
        gotOpts: {
          agent: {},
          timeout: 4000,
          hooks: { afterResponse: [tierHook] }
        }
      })
  })
  const provider = createApiProvider({
    name: 'test-provider',
    url: () => PROVIDER_URL,
    gotOpts: () => ({ hooks: { afterResponse: [providerHook] } }),
    resolve: async ({ providerUrl, request }) =>
      (
        await request(providerUrl, {
          hooks: { afterResponse: [requestHook], beforeRequest: [requestHook] }
        })
      ).body.url
  })

  t.is(await provider('kikobeats', context), AVATAR_URL)
  t.deepEqual(got.firstCall.args[1].hooks, {
    afterResponse: [providerHook, requestHook, tierHook],
    beforeRequest: [requestHook]
  })
})

test('without a tier, provider and request hooks reach got unchanged', async t => {
  const providerHook = response => response
  const requestHook = response => response
  const got = sinon
    .stub()
    .resolves({ statusCode: 200, body: { url: AVATAR_URL } })
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000
  })
  const provider = createApiProvider({
    name: 'test-provider',
    url: () => PROVIDER_URL,
    gotOpts: () => ({ hooks: { afterResponse: [providerHook] } }),
    resolve: async ({ providerUrl, request }) =>
      (await request(providerUrl, { hooks: { afterResponse: [requestHook] } }))
        .body.url
  })

  t.is(await provider('kikobeats'), AVATAR_URL)
  t.deepEqual(got.firstCall.args[1].hooks, {
    afterResponse: [providerHook, requestHook]
  })
})

test('with the real core got, tier hooks keep the reserved address guard', async t => {
  const createGot = require('../../../src/util/got')
  const got = createGot({
    cacheableLookup: false,
    isReservedIp: async () => true
  })
  const outcome = {}
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 5000,
    onFetch: async ({ attempt }) => {
      try {
        outcome.value = await attempt({
          tier: 'datacenter',
          gotOpts: { hooks: { afterResponse: [response => response] } }
        })
      } catch (error) {
        outcome.error = error
      }
    }
  })
  const provider = createApiProvider({
    name: 'local',
    url: () => 'http://127.0.0.1:9/avatar',
    getter: ({ body }) => body?.avatar
  })

  await provider('input', context)
  t.regex(
    String(outcome.error?.message),
    /is not resolving to unicast IP address/
  )
})

test('with the real got, a json body is sent through the agent of the tier', async t => {
  const http = require('http')
  const received = []
  const server = http.createServer(async (req, res) => {
    const body = Buffer.concat(await req.toArray()).toString()
    received.push([req.method, req.headers['content-type'], body])
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ avatar: AVATAR_URL }))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const agent = new http.Agent({ keepAlive: true })
  t.teardown(() => {
    agent.destroy()
    server.close()
  })
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got: require('got').default,
    PROXY_TIMEOUT: 5000,
    onFetch: ({ attempt }) =>
      attempt({
        tier: 'datacenter',
        gotOpts: { agent: { http: agent }, timeout: 5000 }
      })
  })
  const provider = createApiProvider({
    name: 'local',
    url: () => `http://127.0.0.1:${server.address().port}/graphql`,
    resolve: async ({ providerUrl, request }) => {
      const { body } = await request(providerUrl, {
        method: 'POST',
        json: { query: 'avatar' }
      })
      return body.avatar
    }
  })

  t.is(await provider('input', context), AVATAR_URL)
  t.deepEqual(received, [['POST', 'application/json', '{"query":"avatar"}']])
  t.is(Object.keys(agent.freeSockets).length, 1)
})

test('with the real got, a tier hook can restore a header the proxy moved', async t => {
  const http = require('http')
  const server = http.createServer((req, res) => {
    res.writeHead(302, {
      'x-proxy-redirected-location': 'https://cdn.example/avatar.png'
    })
    res.end()
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.teardown(() => server.close())

  const restoreLocation = response => {
    response.headers.location ??=
      response.headers['x-proxy-redirected-location']
    return response
  }
  const { createApiProvider } = require('../../../src/util/api-provider')({
    got: require('got').default.extend({ dnsCache: false }),
    PROXY_TIMEOUT: 5000,
    onFetch: ({ attempt }) =>
      attempt({
        tier: 'datacenter',
        gotOpts: { hooks: { afterResponse: [restoreLocation] } }
      })
  })
  const provider = createApiProvider({
    name: 'local',
    url: () => `http://127.0.0.1:${server.address().port}/avatar/`,
    resolve: async ({ providerUrl, request }) => {
      const { headers } = await request(providerUrl, {
        method: 'HEAD',
        responseType: 'text',
        followRedirect: false
      })
      return headers.location
    }
  })

  t.is(await provider('input', context), 'https://cdn.example/avatar.png')
})
