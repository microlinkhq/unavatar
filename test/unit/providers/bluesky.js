'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/bluesky')

const { getAvatar, getAvatarUrl } = factory

const createBluesky = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const attemptOf = async (got, input) => {
  let outcome
  const bluesky = createBluesky(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await bluesky(input)
  return outcome
}

const avatarUrl =
  'https://cdn.bsky.app/img/avatar/plain/did:plc:oky5czdrnfjpqslsw2a5iclo/bafkreihxtnc37g7jqdcgidtkknwuswtjiijcdnc6cx4imc4oq33cnsc5da'

const did = 'did:plc:oky5czdrnfjpqslsw2a5iclo'

test('.getAvatarUrl builds the profile API URL', t => {
  t.is(
    getAvatarUrl('jay.bsky.team'),
    'https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=jay.bsky.team'
  )
})

test('.getAvatarUrl encodes the actor', t => {
  t.is(
    getAvatarUrl(did),
    'https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=did%3Aplc%3Aoky5czdrnfjpqslsw2a5iclo'
  )
})

test('.getAvatar returns the avatar', t => {
  t.is(getAvatar({ body: { did, avatar: avatarUrl }, NOT_FOUND }), avatarUrl)
})

test('.getAvatar treats a profile without avatar as not found', t => {
  t.is(getAvatar({ body: { did }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { did, avatar: null }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { did, avatar: '' }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats a body that is not a profile as empty', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('bluesky resolves the avatar from the profile API', async t => {
  const bluesky = createBluesky(async (url, opts) => {
    t.is(
      url,
      'https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=jay.bsky.team'
    )
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return { statusCode: 200, body: { did, avatar: avatarUrl } }
  })

  t.is(await bluesky('jay.bsky.team'), avatarUrl)
})

test('bluesky returns undefined when the actor is missing', async t => {
  const bluesky = createBluesky(async () => ({
    statusCode: 400,
    body: { error: 'InvalidRequest', message: 'Profile not found' }
  }))

  t.is(await bluesky('missing.bsky.social'), undefined)
})

test('bluesky reports a missing actor as not found, so it is not retried through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({
      statusCode: 400,
      body: { error: 'InvalidRequest', message: 'Profile not found' }
    }),
    'missing.bsky.social'
  )

  t.is(outcome.value, NOT_FOUND)
})

test('bluesky reports a profile without avatar as not found', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 200, body: { did } }),
    'jay.bsky.team'
  )

  t.is(outcome.value, NOT_FOUND)
})

test('bluesky reports a server error as empty, so a proxy tier may retry it', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 502, body: {} }),
    'jay.bsky.team'
  )

  t.false(outcome.error.blocked)
  t.is(outcome.error.code, 'empty_getter_result')
})

for (const statusCode of [403, 429]) {
  test(`bluesky reports a ${statusCode} as blocked, so onFetch can retry through a proxy`, async t => {
    const outcome = await attemptOf(
      async () => ({ statusCode, body: {} }),
      'jay.bsky.team'
    )

    t.true(outcome.error.blocked)
  })
}

test('bluesky reports a 410 Gone as not found, so it is not retried through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 410, body: {} }),
    'gone.bsky.social'
  )

  t.is(outcome.value, NOT_FOUND)
})
