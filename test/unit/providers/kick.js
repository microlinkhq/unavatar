'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/kick')

const { getAvatar, getAvatarUrl } = factory

const createKick = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const avatarUrl =
  'https://files.kick.com/images/user/676/profile_image/conversion/avatar-fullsize.webp'

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

test('.getAvatarUrl builds the channel API URL', t => {
  t.is(getAvatarUrl('xqc'), 'https://kick.com/api/v2/channels/xqc')
})

test('.getAvatarUrl encodes the input', t => {
  t.is(getAvatarUrl('a b'), 'https://kick.com/api/v2/channels/a%20b')
})

test('.getAvatar returns the profile_pic', t => {
  t.is(
    getAvatar({ body: { user: { profile_pic: avatarUrl } }, NOT_FOUND }),
    avatarUrl
  )
})

test('.getAvatar treats a missing or empty profile_pic as not found', t => {
  t.is(getAvatar({ body: { user: {} }, NOT_FOUND }), NOT_FOUND)
  t.is(
    getAvatar({ body: { user: { profile_pic: null } }, NOT_FOUND }),
    NOT_FOUND
  )
  t.is(getAvatar({ body: { user: { profile_pic: '' } }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats a body without user as an unexpected shape', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('kick resolves the avatar from the channels API', async t => {
  const kick = createKick(async (url, opts) => {
    t.is(url, 'https://kick.com/api/v2/channels/xqc')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return { statusCode: 200, body: { user: { profile_pic: avatarUrl } } }
  })

  t.is(await kick('xqc'), avatarUrl)
})

test('kick returns undefined when the channel is missing', async t => {
  const kick = createKick(async () => ({
    statusCode: 404,
    body: { error: 'Not Found', message: 'Channel not found.', status: 404 }
  }))

  t.is(await kick('missing'), undefined)
})

test('kick reports a missing channel as not found, so it is not retried through a proxy', async t => {
  let outcome
  const kick = createKick(
    async () => ({ statusCode: 404, body: { message: 'Channel not found.' } }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await kick('missing'), undefined)
  t.is(outcome.value, NOT_FOUND)
})

test('kick reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  let outcome
  const kick = createKick(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await kick('xqc'), undefined)
  t.true(outcome.error.blocked)
})
