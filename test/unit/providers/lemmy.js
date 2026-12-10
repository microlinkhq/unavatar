'use strict'

const { default: test } = require('ava')
const sinon = require('sinon')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND,
  withTextBodies
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/lemmy')

const { getAvatar, getAvatarUrl, parseInput } = factory

const createLemmy = (got, isReservedIp = async () => false, onFetch) =>
  factory(
    createApiProviderCtx({ got: withTextBodies(got), isReservedIp, onFetch })
  )

const captureOutcome = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

const avatarUrl =
  'https://lemmy.world/pictrs/image/2f75baeb-34c1-4a8b-8d1e-bc0a52b47a62.png'

const userResponse = avatar => ({
  statusCode: 200,
  body: { person_view: { person: { name: 'ruud', avatar } } }
})

test('.parseInput accepts user@instance with or without a leading @', t => {
  const expected = { username: 'ruud', server: 'lemmy.world' }
  t.deepEqual(parseInput('ruud@lemmy.world'), expected)
  t.deepEqual(parseInput('@ruud@lemmy.world'), expected)
})

test('.parseInput rejects inputs without a single valid instance', t => {
  for (const input of [
    'ruud',
    '@ruud@',
    '@@localhost:8080',
    'ruud@lemmy.world/u/x',
    '@user@a@127.0.0.1'
  ]) {
    t.is(parseInput(input), undefined, input)
  }
})

test('.getAvatarUrl builds the instance user API URL', t => {
  t.is(
    getAvatarUrl({ username: 'ruud', server: 'lemmy.world' }),
    'https://lemmy.world/api/v3/user?username=ruud'
  )
})

test('.getAvatarUrl encodes the username', t => {
  t.is(
    getAvatarUrl({ username: 'a&b=c', server: 'lemmy.ml' }),
    'https://lemmy.ml/api/v3/user?username=a%26b%3Dc'
  )
})

test('.getAvatar reads the person avatar', t => {
  t.is(getAvatar({ body: userResponse(avatarUrl).body, NOT_FOUND }), avatarUrl)
})

test('.getAvatar treats a person without avatar as not found', t => {
  t.is(
    getAvatar({
      body: { person_view: { person: { name: 'auzy1' } } },
      NOT_FOUND
    }),
    NOT_FOUND
  )
  t.is(getAvatar({ body: userResponse('').body, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: userResponse(null).body, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar leaves a body without a person unrecognized', t => {
  for (const body of [
    { error: 'couldnt_find_person' },
    {},
    null,
    '<html></html>'
  ]) {
    t.is(getAvatar({ body, NOT_FOUND }), undefined)
  }
})

test('lemmy resolves the avatar from the home instance API', async t => {
  const got = sinon.stub().resolves(userResponse(avatarUrl))

  t.is(await createLemmy(got)('@ruud@lemmy.world'), avatarUrl)
  t.true(got.calledOnce)
  t.is(got.firstCall.args[0], 'https://lemmy.world/api/v3/user?username=ruud')
  t.is(got.firstCall.args[1].responseType, 'text')
  t.false(got.firstCall.args[1].throwHttpErrors)
})

test('lemmy returns undefined when the user is missing', async t => {
  const got = sinon.stub().resolves({
    statusCode: 404,
    body: { error: 'couldnt_find_person' }
  })

  t.is(await createLemmy(got)('nobody@lemmy.world'), undefined)
})

test('lemmy returns undefined when the user has no avatar', async t => {
  const got = sinon.stub().resolves({
    statusCode: 200,
    body: { person_view: { person: { name: 'auzy1' } } }
  })

  t.is(await createLemmy(got)('auzy1@lemmy.world'), undefined)
})

test('lemmy does not call the API for unparseable input', async t => {
  const got = sinon.stub()
  const lemmy = createLemmy(got)

  for (const input of ['ruud', '@ruud@', '@@localhost:8080']) {
    t.is(await lemmy(input), undefined, input)
  }

  t.false(got.called)
})

test('lemmy blocks reserved IP addresses (SSRF)', async t => {
  const got = sinon.stub()
  const isReservedIp = sinon.stub().resolves(true)
  const lemmy = createLemmy(got, isReservedIp)

  for (const input of [
    'user@127.0.0.1',
    'user@169.254.169.254',
    'user@10.0.0.1',
    'user@localhost'
  ]) {
    t.is(await lemmy(input), undefined, input)
  }

  t.deepEqual(
    isReservedIp.args.map(([server]) => server),
    ['127.0.0.1', '169.254.169.254', '10.0.0.1', 'localhost']
  )
  t.false(got.called)
})

test('lemmy reports a missing user as not found, so it is not retried through a proxy', async t => {
  const got = sinon.stub().resolves({
    statusCode: 404,
    body: { error: 'couldnt_find_person' }
  })
  const state = captureOutcome()

  await createLemmy(got, undefined, state.onFetch)('nobody@lemmy.world')
  t.is(state.outcome.value, NOT_FOUND)
})

test('lemmy reports a user without avatar as not found', async t => {
  const got = sinon.stub().resolves(userResponse(null))
  const state = captureOutcome()

  await createLemmy(got, undefined, state.onFetch)('auzy1@lemmy.world')
  t.is(state.outcome.value, NOT_FOUND)
})

test('lemmy reports a 403 challenge as blocked', async t => {
  const got = sinon.stub().resolves({
    statusCode: 403,
    body: '<html><title>Just a moment...</title></html>'
  })
  const state = captureOutcome()

  t.is(
    await createLemmy(got, undefined, state.onFetch)('ruud@lemmy.world'),
    undefined
  )
  t.true(state.outcome.error.blocked)
})

test('lemmy checks the instance for SSRF before onFetch runs any tier', async t => {
  const got = sinon.stub()
  const lemmy = createLemmy(
    got,
    async () => true,
    () => t.fail('onFetch must not run for a reserved instance')
  )

  t.is(await lemmy('user@169.254.169.254'), undefined)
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
    await createLemmy(got, undefined, onFetch)('@someone@example.com'),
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

  await createLemmy(got, async () => false, onFetch)('@someone@example.com')
  t.true(state.outcome.error.blocked)
})

test('reports a 410 Gone account as not found', async t => {
  const got = async () => ({ statusCode: 410, body: { error: 'gone' } })
  const state = { outcome: undefined }
  const onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }

  await createLemmy(got, async () => false, onFetch)('@someone@example.com')
  t.is(state.outcome.value, NOT_FOUND)
})

test('a user whose posts mention an antibot vendor still resolves', async t => {
  const got = async () => ({
    statusCode: 200,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      person_view: {
        person: { avatar: 'https://lemmy.example/pictrs/image/alice.png' }
      },
      comments: [
        {
          comment: {
            content:
              'The challenge loads from captcha-delivery.com, Protected by Reblaze'
          }
        }
      ]
    })
  })

  t.is(
    await createLemmy(got)('@alice@lemmy.example'),
    'https://lemmy.example/pictrs/image/alice.png'
  )
})

test('lemmy escalates a 5xx instead of reporting not found', async t => {
  const state = captureOutcome()
  const lemmy = createLemmy(
    async () => ({ statusCode: 503, body: {} }),
    undefined,
    state.onFetch
  )

  t.is(await lemmy('ruud@lemmy.world'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('lemmy escalates truncated JSON instead of calling the person not found', async t => {
  const state = captureOutcome()
  const lemmy = createLemmy(
    async () => ({
      statusCode: 200,
      headers: { 'content-type': 'application/json' },
      body: '{"person_view":'
    }),
    undefined,
    state.onFetch
  )

  t.is(await lemmy('ruud@lemmy.world'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})
