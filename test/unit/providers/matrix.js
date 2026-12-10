'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/matrix')

const { parseInput, getMediaUrl } = factory

const WELL_KNOWN_URL = 'https://matrix.org/.well-known/matrix/client'
const HOMESERVER_URL = 'https://matrix-client.matrix.org'
const PROFILE_URL =
  'https://matrix-client.matrix.org/_matrix/client/v3/profile/%40matthew%3Amatrix.org/avatar_url'
const AVATAR_URL =
  'https://matrix-client.matrix.org/_matrix/media/v3/download/matrix.org/oUxxDyzQOHdVDMxgwFzyCWEe'

const toWire = ({ statusCode, body }) => ({
  statusCode,
  body: typeof body === 'string' ? body : JSON.stringify(body)
})

const createGot = routes => {
  const calls = []
  const got = async (url, opts) => {
    calls.push(url)
    got.opts.push(opts)
    const route = routes[url]
    if (route instanceof Error) throw route
    return toWire(
      route ?? { statusCode: 404, body: { errcode: 'M_NOT_FOUND' } }
    )
  }
  got.calls = calls
  got.opts = []
  return got
}

const createMatrix = (got, isReservedIp = async () => false, onFetch) =>
  factory(createApiProviderCtx({ got, isReservedIp, onFetch }))

const captureOutcome = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

const MASTODON_404_PAGE =
  '<!DOCTYPE html><html><head><title>The page you are looking for isn&#39;t here.</title></head></html>'

const matrixOrgRoutes = {
  [WELL_KNOWN_URL]: {
    statusCode: 200,
    body: { 'm.homeserver': { base_url: `${HOMESERVER_URL}/` } }
  },
  [PROFILE_URL]: {
    statusCode: 200,
    body: { avatar_url: 'mxc://matrix.org/oUxxDyzQOHdVDMxgwFzyCWEe' }
  }
}

test('parses @user:server', t => {
  t.deepEqual(parseInput('@matthew:matrix.org'), {
    userId: '@matthew:matrix.org',
    server: 'matrix.org',
    hostname: 'matrix.org'
  })
})

test('parses user:server without leading @', t => {
  t.deepEqual(parseInput('sumner:nevarro.space'), {
    userId: '@sumner:nevarro.space',
    server: 'nevarro.space',
    hostname: 'nevarro.space'
  })
})

test('defaults a bare username to matrix.org', t => {
  t.deepEqual(parseInput('matthew'), {
    userId: '@matthew:matrix.org',
    server: 'matrix.org',
    hostname: 'matrix.org'
  })
  t.deepEqual(parseInput('@matthew'), {
    userId: '@matthew:matrix.org',
    server: 'matrix.org',
    hostname: 'matrix.org'
  })
})

test('accepts / in the localpart, as the Matrix spec allows', t => {
  t.deepEqual(parseInput('@bridge/alice:matrix.org'), {
    userId: '@bridge/alice:matrix.org',
    server: 'matrix.org',
    hostname: 'matrix.org'
  })
})

test('keeps an explicit port on the server', t => {
  t.deepEqual(parseInput('@user:example.org:8448'), {
    userId: '@user:example.org:8448',
    server: 'example.org:8448',
    hostname: 'example.org'
  })
})

test('returns undefined for malformed ids', t => {
  t.is(parseInput(''), undefined)
  t.is(parseInput('@'), undefined)
  t.is(parseInput('@:matrix.org'), undefined)
  t.is(parseInput('@user:'), undefined)
  t.is(parseInput('@user@matrix.org'), undefined)
  t.is(parseInput('@user:evil.com/path'), undefined)
  t.is(parseInput('@user:evil.com?x=1'), undefined)
  t.is(parseInput('@user:a@127.0.0.1'), undefined)
  t.is(parseInput(undefined), undefined)
})

test('.getMediaUrl maps an mxc URI to the download endpoint', t => {
  t.is(
    getMediaUrl(HOMESERVER_URL, 'mxc://matrix.org/oUxxDyzQOHdVDMxgwFzyCWEe'),
    AVATAR_URL
  )
})

test('.getMediaUrl keeps a remote media origin with a port', t => {
  t.is(
    getMediaUrl(HOMESERVER_URL, 'mxc://example.org:8448/abc_123-XYZ'),
    'https://matrix-client.matrix.org/_matrix/media/v3/download/example.org:8448/abc_123-XYZ'
  )
})

test('.getMediaUrl rejects anything that is not an mxc URI', t => {
  t.is(getMediaUrl(HOMESERVER_URL, undefined), undefined)
  t.is(getMediaUrl(HOMESERVER_URL, null), undefined)
  t.is(getMediaUrl(HOMESERVER_URL, ''), undefined)
  t.is(getMediaUrl(HOMESERVER_URL, 'https://evil.com/a.png'), undefined)
  t.is(getMediaUrl(HOMESERVER_URL, 'mxc://matrix.org/../admin'), undefined)
  t.is(getMediaUrl(HOMESERVER_URL, 'mxc://../admin'), undefined)
})

test('resolves the avatar through the well-known homeserver', async t => {
  const got = createGot(matrixOrgRoutes)
  const matrix = createMatrix(got)

  t.is(await matrix('@matthew:matrix.org'), AVATAR_URL)
  t.deepEqual(got.calls, [WELL_KNOWN_URL, PROFILE_URL])
})

test('resolves a bare username on matrix.org', async t => {
  const matrix = createMatrix(createGot(matrixOrgRoutes))
  t.is(await matrix('matthew'), AVATAR_URL)
})

test('falls back to the server name when well-known is missing', async t => {
  const got = createGot({
    'https://nevarro.space/_matrix/client/v3/profile/%40sumner%3Anevarro.space/avatar_url':
      {
        statusCode: 200,
        body: { avatar_url: 'mxc://nevarro.space/mXyVlvxciYhhWIILeUbqtYoJ' }
      }
  })
  const matrix = createMatrix(got)

  t.is(
    await matrix('@sumner:nevarro.space'),
    'https://nevarro.space/_matrix/media/v3/download/nevarro.space/mXyVlvxciYhhWIILeUbqtYoJ'
  )
})

test('falls back to the server name when well-known is an HTML page', async t => {
  const got = createGot({
    'https://example.org/.well-known/matrix/client': {
      statusCode: 200,
      body: '<!DOCTYPE html><html><body>app shell</body></html>'
    },
    'https://example.org/_matrix/client/v3/profile/%40user%3Aexample.org/avatar_url':
      { statusCode: 200, body: { avatar_url: 'mxc://example.org/abc123' } }
  })
  const matrix = createMatrix(got)

  t.is(
    await matrix('@user:example.org'),
    'https://example.org/_matrix/media/v3/download/example.org/abc123'
  )
})

test('returns undefined when the user does not exist', async t => {
  const got = createGot({ [WELL_KNOWN_URL]: matrixOrgRoutes[WELL_KNOWN_URL] })
  const matrix = createMatrix(got)

  t.is(await matrix('@nosuchuserxyz123abc:matrix.org'), undefined)
})

test('returns undefined when the user has no avatar', async t => {
  for (const body of [{}, { avatar_url: null }]) {
    const matrix = createMatrix(
      createGot({
        [WELL_KNOWN_URL]: matrixOrgRoutes[WELL_KNOWN_URL],
        [PROFILE_URL]: { statusCode: 200, body }
      })
    )
    t.is(await matrix('@matthew:matrix.org'), undefined)
  }
})

test('returns undefined when the homeserver requires auth for profiles', async t => {
  const matrix = createMatrix(
    createGot({
      [WELL_KNOWN_URL]: matrixOrgRoutes[WELL_KNOWN_URL],
      [PROFILE_URL]: { statusCode: 401, body: { errcode: 'M_MISSING_TOKEN' } }
    })
  )
  t.is(await matrix('@matthew:matrix.org'), undefined)
})

test('does not request anything for malformed ids', async t => {
  const got = createGot({})
  const matrix = createMatrix(got)

  for (const input of ['@:matrix.org', '@user:', '@user:evil.com/path']) {
    t.is(await matrix(input), undefined)
  }
  t.deepEqual(got.calls, [])
})

test('blocks reserved server addresses (SSRF)', async t => {
  const got = createGot({})
  const matrix = createMatrix(got, async () => true)

  for (const input of [
    '@user:127.0.0.1',
    '@user:169.254.169.254',
    '@user:10.0.0.1',
    '@user:localhost:8448'
  ]) {
    t.is(await matrix(input), undefined, `should block ${input}`)
  }
  t.deepEqual(got.calls, [])
})

test('blocks a well-known homeserver on a reserved address (SSRF)', async t => {
  const got = createGot({
    'https://attacker.com/.well-known/matrix/client': {
      statusCode: 200,
      body: { 'm.homeserver': { base_url: 'http://169.254.169.254' } }
    }
  })
  const matrix = createMatrix(
    got,
    async hostname => hostname === '169.254.169.254'
  )

  t.is(await matrix('@user:attacker.com'), undefined)
  t.deepEqual(got.calls, ['https://attacker.com/.well-known/matrix/client'])
})

test('ignores a well-known homeserver with a non-http scheme', async t => {
  const got = createGot({
    'https://example.org/.well-known/matrix/client': {
      statusCode: 200,
      body: { 'm.homeserver': { base_url: 'file:///etc/passwd' } }
    }
  })
  const matrix = createMatrix(got)

  t.is(await matrix('@user:example.org'), undefined)
  t.deepEqual(got.calls, [
    'https://example.org/.well-known/matrix/client',
    'https://example.org/_matrix/client/v3/profile/%40user%3Aexample.org/avatar_url'
  ])
})

test('falls back to the server name when well-known is an HTML 404 page', async t => {
  const got = createGot({
    'https://example.org/.well-known/matrix/client': {
      statusCode: 404,
      body: MASTODON_404_PAGE
    },
    'https://example.org/_matrix/client/v3/profile/%40user%3Aexample.org/avatar_url':
      { statusCode: 200, body: { avatar_url: 'mxc://example.org/abc123' } }
  })
  const state = captureOutcome()

  t.is(
    await createMatrix(got, undefined, state.onFetch)('@user:example.org'),
    'https://example.org/_matrix/media/v3/download/example.org/abc123'
  )
})

test('requests well-known and profile as text, so an HTML page is never read as a block', async t => {
  const got = createGot(matrixOrgRoutes)

  await createMatrix(got)('@matthew:matrix.org')
  t.deepEqual(
    got.opts.map(({ responseType }) => responseType),
    ['text', 'text']
  )
})

test('reports a missing user as not found, so it is not retried through a proxy', async t => {
  const got = createGot({ [WELL_KNOWN_URL]: matrixOrgRoutes[WELL_KNOWN_URL] })
  const state = captureOutcome()

  await createMatrix(
    got,
    undefined,
    state.onFetch
  )('@nosuchuserxyz123abc:matrix.org')
  t.is(state.outcome.value, NOT_FOUND)
})

test('reports a user without avatar as not found', async t => {
  const got = createGot({
    [WELL_KNOWN_URL]: matrixOrgRoutes[WELL_KNOWN_URL],
    [PROFILE_URL]: { statusCode: 200, body: {} }
  })
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@matthew:matrix.org')
  t.is(state.outcome.value, NOT_FOUND)
})

test('reports a server without matrix as not found instead of a block', async t => {
  const got = createGot({
    'https://example.org/.well-known/matrix/client': {
      statusCode: 404,
      body: MASTODON_404_PAGE
    },
    'https://example.org/_matrix/client/v3/profile/%40user%3Aexample.org/avatar_url':
      { statusCode: 404, body: MASTODON_404_PAGE }
  })
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@user:example.org')
  t.is(state.outcome.value, NOT_FOUND)
})

test('leaves a server error on the profile open to a proxy retry', async t => {
  const got = createGot({
    [WELL_KNOWN_URL]: matrixOrgRoutes[WELL_KNOWN_URL],
    [PROFILE_URL]: { statusCode: 502, body: '<html>Bad Gateway</html>' }
  })
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@matthew:matrix.org')
  t.false(state.outcome.error.blocked)
})

test('reports a well-known delegation to a reserved address as not found, so no proxy tier retries it', async t => {
  const got = createGot({
    'https://attacker.com/.well-known/matrix/client': {
      statusCode: 200,
      body: { 'm.homeserver': { base_url: 'http://169.254.169.254' } }
    }
  })
  const state = captureOutcome()
  const matrix = createMatrix(
    got,
    async hostname => hostname === '169.254.169.254',
    state.onFetch
  )

  t.is(await matrix('@user:attacker.com'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
  t.deepEqual(got.calls, ['https://attacker.com/.well-known/matrix/client'])
})

test('checks the server for SSRF before onFetch runs any tier', async t => {
  const got = createGot({})
  const matrix = createMatrix(
    got,
    async () => true,
    () => t.fail('onFetch must not run for a reserved server')
  )

  t.is(await matrix('@user:169.254.169.254'), undefined)
  t.deepEqual(got.calls, [])
})

const NEVARRO_PROFILE_URL =
  'https://nevarro.space/_matrix/client/v3/profile/%40sumner%3Anevarro.space/avatar_url'
const NEVARRO_AVATAR_URL =
  'https://nevarro.space/_matrix/media/v3/download/nevarro.space/mXyVlvxciYhhWIILeUbqtYoJ'

for (const [label, wellKnown] of [
  [
    'a network error',
    Object.assign(new Error('getaddrinfo ENOTFOUND'), { code: 'ENOTFOUND' })
  ],
  ['a 403', { statusCode: 403, body: '<html>Forbidden</html>' }],
  ['a 429', { statusCode: 429, body: { errcode: 'M_LIMIT_EXCEEDED' } }]
]) {
  test(`falls back to the server name when well-known fails with ${label}, as it is only a discovery hint`, async t => {
    const got = createGot({
      'https://nevarro.space/.well-known/matrix/client': wellKnown,
      [NEVARRO_PROFILE_URL]: {
        statusCode: 200,
        body: { avatar_url: 'mxc://nevarro.space/mXyVlvxciYhhWIILeUbqtYoJ' }
      }
    })

    t.is(await createMatrix(got)('@sumner:nevarro.space'), NEVARRO_AVATAR_URL)
  })
}

const CHALLENGE = {
  statusCode: 403,
  body: '<html><title>Just a moment...</title></html>'
}

test('reports a 403 challenge on the profile request as blocked', async t => {
  const got = createGot({ ...matrixOrgRoutes, [PROFILE_URL]: CHALLENGE })
  const state = captureOutcome()

  t.is(
    await createMatrix(got, undefined, state.onFetch)('@matthew:matrix.org'),
    undefined
  )
  t.true(state.outcome.error.blocked)
})

test('reports a challenged server as blocked through its fallback profile request', async t => {
  const got = createGot({
    'https://nevarro.space/.well-known/matrix/client': CHALLENGE,
    [NEVARRO_PROFILE_URL]: CHALLENGE
  })
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@sumner:nevarro.space')
  t.true(state.outcome.error.blocked)
  t.deepEqual(got.calls, [
    'https://nevarro.space/.well-known/matrix/client',
    NEVARRO_PROFILE_URL
  ])
})

test('rethrows a blocked well-known when the fallback profile finds nothing, so a delegated server still escalates', async t => {
  const got = createGot({
    'https://nevarro.space/.well-known/matrix/client': CHALLENGE
  })
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@sumner:nevarro.space')
  t.true(state.outcome.error.blocked)
  t.is(state.outcome.error.statusCode, 403)
})

const ANUBIS = {
  statusCode: 200,
  body: '<!doctype html><html><head><title>Making sure you&#39;re not a bot!</title><script id="anubis_challenge" type="application/json">{"challenge":"x"}</script></head><body></body></html>'
}

test('a challenged well-known with a missing fallback profile escalates as blocked', async t => {
  const got = createGot({
    'https://nevarro.space/.well-known/matrix/client': ANUBIS
  })
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@sumner:nevarro.space')
  t.true(state.outcome.error.blocked)
})

test('a failing well-known with a missing fallback profile stays retryable, never NOT_FOUND', async t => {
  const got = createGot({
    'https://nevarro.space/.well-known/matrix/client': {
      statusCode: 503,
      body: '<html>Service Unavailable</html>'
    }
  })
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@sumner:nevarro.space')
  t.not(state.outcome.value, NOT_FOUND)
  t.false(Boolean(state.outcome.error?.blocked))
})

test('a well-known 404 with a missing fallback profile is NOT_FOUND', async t => {
  const got = createGot({})
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@sumner:nevarro.space')
  t.is(state.outcome.value, NOT_FOUND)
})

test('a host answering plain HTML on every path is not a homeserver, so it is NOT_FOUND', async t => {
  const html = {
    statusCode: 200,
    body: '<!doctype html><html><body>Welcome</body></html>'
  }
  const got = createGot({
    'https://nevarro.space/.well-known/matrix/client': html,
    [NEVARRO_PROFILE_URL]: html
  })
  const state = captureOutcome()

  await createMatrix(got, undefined, state.onFetch)('@sumner:nevarro.space')
  t.is(state.outcome.value, NOT_FOUND)
})

test('reports a profile that is gone as not found', async t => {
  const got = createGot({
    'https://matrix.org/.well-known/matrix/client': {
      statusCode: 404,
      body: {}
    },
    'https://matrix.org/_matrix/client/v3/profile/%40gone%3Amatrix.org/avatar_url':
      { statusCode: 410, body: {} }
  })
  const state = captureOutcome()

  t.is(await createMatrix(got, undefined, state.onFetch)('gone'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('reads a well-known that is gone as no delegation, so a missing user stays not found', async t => {
  const got = createGot({
    'https://example.org/.well-known/matrix/client': {
      statusCode: 410,
      body: {}
    }
  })
  const state = captureOutcome()

  t.is(
    await createMatrix(got, undefined, state.onFetch)('@user:example.org'),
    undefined
  )
  t.is(state.outcome.value, NOT_FOUND)
})

test('leaves a truncated JSON well-known open to a proxy retry instead of assuming no delegation', async t => {
  const got = async url =>
    url.endsWith('/.well-known/matrix/client')
      ? {
          statusCode: 200,
          headers: { 'content-type': 'application/json' },
          body: '{"m.homeserver":'
        }
      : { statusCode: 404, headers: {}, body: '{"errcode":"M_NOT_FOUND"}' }
  const state = captureOutcome()

  t.is(
    await createMatrix(got, undefined, state.onFetch)('@user:example.org'),
    undefined
  )
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('leaves a truncated JSON profile open to a proxy retry instead of calling it not found', async t => {
  const got = async url =>
    url.endsWith('/.well-known/matrix/client')
      ? { statusCode: 404, headers: {}, body: '' }
      : {
          statusCode: 200,
          headers: { 'content-type': 'application/json' },
          body: '{"avatar_url":'
        }
  const state = captureOutcome()

  t.is(
    await createMatrix(got, undefined, state.onFetch)('@user:example.org'),
    undefined
  )
  t.is(state.outcome.error.code, 'empty_getter_result')
})
