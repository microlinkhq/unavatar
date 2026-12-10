'use strict'

const { default: test } = require('ava')
const sinon = require('sinon')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND,
  withTextBodies
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/mastodon')

const { parseInput, isValidServer, getAvatar, getAvatarUrl } = factory

const captureOutcome = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

const avatarUrl =
  'https://files.mastodon.social/accounts/avatars/original/avatar.png'

test('isValidServer accepts bare hosts with optional port', t => {
  t.true(isValidServer('mastodon.social'))
  t.true(isValidServer('Mastodon.Social'))
  t.true(isValidServer('example.org:8448'))
  t.true(isValidServer('127.0.0.1'))
  t.true(isValidServer('[::1]:8448'))
})

test('isValidServer rejects anything beyond a bare host', t => {
  t.false(isValidServer(''))
  t.false(isValidServer('user:pass@host'))
  t.false(isValidServer('host/path'))
  t.false(isValidServer('host?q=1'))
  t.false(isValidServer('host#hash'))
  t.false(isValidServer('host:443'))
  t.false(isValidServer('host:99999'))
  t.false(isValidServer('a@b'))
})

test('parses @user@server format', t => {
  t.deepEqual(parseInput('@kiko@indieweb.social'), {
    username: 'kiko',
    server: 'indieweb.social'
  })
})

test('parses user@server format without leading @', t => {
  t.deepEqual(parseInput('kiko@indieweb.social'), {
    username: 'kiko',
    server: 'indieweb.social'
  })
})

test('returns undefined for bare username without server', t => {
  t.is(parseInput('kikobeats'), undefined)
})

test('returns undefined for malformed handles', t => {
  t.is(parseInput('@@localhost:8080'), undefined)
  t.is(parseInput('@user@'), undefined)
  t.is(parseInput('@user@a@127.0.0.1'), undefined)
})

const createMastodon = (got, isReservedIp, onFetch) =>
  factory(
    createApiProviderCtx({ got: withTextBodies(got), isReservedIp, onFetch })
  )

test('.getAvatarUrl builds the instance lookup API URL', t => {
  t.is(
    getAvatarUrl({ username: 'a&b', server: 'indieweb.social' }),
    'https://indieweb.social/api/v1/accounts/lookup?acct=a%26b'
  )
})

test('.getAvatar reads the account avatar', t => {
  t.is(
    getAvatar({ body: { id: '1', avatar: avatarUrl }, NOT_FOUND }),
    avatarUrl
  )
})

test('.getAvatar treats an account without avatar as not found', t => {
  t.is(getAvatar({ body: { id: '1' }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { id: '1', avatar: '' }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar leaves a body that is not an account unrecognized', t => {
  for (const body of [
    { error: 'Record not found' },
    {},
    null,
    '<html></html>'
  ]) {
    t.is(getAvatar({ body, NOT_FOUND }), undefined)
  }
})

test('provider calls the instance lookup API and returns avatar', async t => {
  const got = sinon.stub().resolves({
    statusCode: 200,
    body: { id: '109338671910114622', avatar: avatarUrl }
  })

  const mastodon = createMastodon(got, async () => false)
  const result = await mastodon('@kiko@indieweb.social')

  t.is(result, avatarUrl)
  t.true(got.calledOnce)
  t.is(
    got.firstCall.args[0],
    'https://indieweb.social/api/v1/accounts/lookup?acct=kiko'
  )
})

test('provider returns undefined for unparseable input', async t => {
  const got = sinon.stub()
  const mastodon = createMastodon(got, async () => false)
  const result = await mastodon('justausername')

  t.is(result, undefined)
  t.false(got.called)
})

test('provider does not call lookup for malformed handles', async t => {
  const got = sinon.stub()
  const mastodon = createMastodon(got, async () => false)

  for (const input of ['@@localhost:8080', '@user@', '@user@a@127.0.0.1']) {
    const result = await mastodon(input)
    t.is(result, undefined)
  }

  t.false(got.called)
})

test('provider blocks reserved IP addresses (SSRF)', async t => {
  const got = sinon.stub()
  const mastodon = createMastodon(got, async () => true)

  for (const input of [
    '@user@127.0.0.1',
    '@user@169.254.169.254',
    '@user@10.0.0.1',
    '@user@192.168.1.1',
    '@user@0.0.0.0',
    '@user@localhost'
  ]) {
    const result = await mastodon(input)
    t.is(result, undefined, `should block ${input}`)
  }

  t.false(got.called)
})

test('provider reports a missing account as not found, so it is not retried through a proxy', async t => {
  const got = sinon.stub().resolves({
    statusCode: 404,
    body: { error: 'Record not found' }
  })
  const state = captureOutcome()

  const mastodon = createMastodon(got, async () => false, state.onFetch)
  t.is(await mastodon('@nobody@mastodon.social'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('provider reports a 403 challenge as blocked', async t => {
  const got = sinon.stub().resolves({
    statusCode: 403,
    body: '<html><title>Just a moment...</title></html>'
  })
  const state = captureOutcome()

  const mastodon = createMastodon(got, async () => false, state.onFetch)
  t.is(await mastodon('@kiko@indieweb.social'), undefined)
  t.true(state.outcome.error.blocked)
})

test('provider checks the instance for SSRF before onFetch runs any tier', async t => {
  const got = sinon.stub()
  const isReservedIp = sinon.stub().resolves(true)
  const mastodon = createMastodon(got, isReservedIp, () =>
    t.fail('onFetch must not run for a reserved instance')
  )

  t.is(await mastodon('@user@169.254.169.254'), undefined)
  t.deepEqual(isReservedIp.args, [['169.254.169.254']])
  t.false(got.called)
})

test('reports a host that answers HTML on the API path as not found, so no proxy tier retries it', async t => {
  const got = async () => ({
    statusCode: 200,
    body: '<!doctype html><html><body>Welcome</body></html>'
  })
  const state = { outcome: undefined }
  const onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }

  t.is(
    await createMastodon(
      got,
      async () => false,
      onFetch
    )('@someone@example.com'),
    undefined
  )
  t.is(state.outcome.value, NOT_FOUND)
})

test('reports an Anubis challenge on the API path as blocked, not as a missing account', async t => {
  const got = async () => ({
    statusCode: 200,
    headers: { 'content-type': 'text/html' },
    body: '<!doctype html><html><head><title>Making sure you&#39;re not a bot!</title><script id="anubis_challenge" type="application/json">{"challenge":"x"}</script></head><body></body></html>'
  })
  const state = { outcome: undefined }
  const onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }

  await createMastodon(got, async () => false, onFetch)('@someone@example.com')
  t.true(state.outcome.error.blocked)
})

test('reports a 410 Gone account as not found', async t => {
  const got = async () => ({ statusCode: 410, body: { error: 'gone' } })
  const state = { outcome: undefined }
  const onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }

  await createMastodon(got, async () => false, onFetch)('@someone@example.com')
  t.is(state.outcome.value, NOT_FOUND)
})

test('an account whose bio mentions an antibot vendor still resolves', async t => {
  const got = async () => ({
    statusCode: 200,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      id: '109338671910114622',
      note: '<p>Formerly on the Sucuri Website Firewall team, captcha-delivery.com</p>',
      avatar: 'https://media.example.social/avatars/alice.png'
    })
  })

  t.is(
    await createMastodon(got, async () => false)('@alice@example.social'),
    'https://media.example.social/avatars/alice.png'
  )
})

test('mastodon escalates a 5xx instead of reporting not found', async t => {
  const state = captureOutcome()
  const mastodon = createMastodon(
    async () => ({ statusCode: 503, body: {} }),
    async () => false,
    state.onFetch
  )

  t.is(await mastodon('@Gargron@mastodon.social'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('mastodon escalates truncated JSON instead of calling the account not found', async t => {
  const state = captureOutcome()
  const mastodon = createMastodon(
    async () => ({
      statusCode: 200,
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: '{"id":'
    }),
    async () => false,
    state.onFetch
  )

  t.is(await mastodon('@Gargron@mastodon.social'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})
