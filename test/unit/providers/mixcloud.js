'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/mixcloud')

const { parseInput, getAvatarUrl, getAvatar } = factory

const createMixcloud = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const THUMBNAILER_URL = 'https://thumbnailer.mixcloud.com/unsafe'
const PROFILE_KEY = 'profile/2/7/9/e/c70a-cdba-4fb6-a57d-c16f5520fdc9'

const createPictures = key => ({
  small: `${THUMBNAILER_URL}/25x25/${key}`,
  thumbnail: `${THUMBNAILER_URL}/50x50/${key}`,
  medium_mobile: `${THUMBNAILER_URL}/80x80/${key}`,
  medium: `${THUMBNAILER_URL}/100x100/${key}`,
  large: `${THUMBNAILER_URL}/300x300/${key}`,
  '320wx320h': `${THUMBNAILER_URL}/320x320/${key}`,
  extra_large: `${THUMBNAILER_URL}/600x600/${key}`,
  '640wx640h': `${THUMBNAILER_URL}/640x640/${key}`
})

test('.parseInput strips a leading @', t => {
  t.is(parseInput('@spartacus'), 'spartacus')
  t.is(parseInput('spartacus'), 'spartacus')
})

test('.getAvatarUrl builds encoded user API URL', t => {
  t.is(getAvatarUrl('spartacus'), 'https://api.mixcloud.com/spartacus/')
  t.is(
    getAvatarUrl('trung-nguyễn189'),
    'https://api.mixcloud.com/trung-nguy%E1%BB%85n189/'
  )
})

test('.getAvatar picks the largest square picture', t => {
  t.is(
    getAvatar({
      body: {
        username: 'spartacus',
        pictures: {
          ...createPictures(PROFILE_KEY),
          '1024wx1024h': `${THUMBNAILER_URL}/1024x1024/${PROFILE_KEY}`,
          '1200wx628h': `${THUMBNAILER_URL}/1200x628/${PROFILE_KEY}`
        }
      },
      NOT_FOUND
    }),
    `${THUMBNAILER_URL}/1024x1024/${PROFILE_KEY}`
  )
})

test('.getAvatar treats a user without pictures as not found', t => {
  t.is(getAvatar({ body: { username: 'x' }, NOT_FOUND }), NOT_FOUND)
  t.is(
    getAvatar({ body: { username: 'x', pictures: {} }, NOT_FOUND }),
    NOT_FOUND
  )
})

test('.getAvatar treats a body without username as an unexpected shape', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('mixcloud resolves the largest picture from the user profile', async t => {
  const mixcloud = createMixcloud(async (url, opts) => {
    t.is(url, 'https://api.mixcloud.com/spartacus/')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: { username: 'spartacus', pictures: createPictures(PROFILE_KEY) }
    }
  })

  t.is(
    await mixcloud('@spartacus'),
    'https://thumbnailer.mixcloud.com/unsafe/640x640/profile/2/7/9/e/c70a-cdba-4fb6-a57d-c16f5520fdc9'
  )
})

test('mixcloud returns undefined for the default placeholder picture', async t => {
  const mixcloud = createMixcloud(async () => ({
    statusCode: 200,
    body: {
      username: 'aaa_716',
      pictures: createPictures('defaults/users/v2/0.png')
    }
  }))

  t.is(await mixcloud('aaa_716'), undefined)
})

test('mixcloud returns undefined when the user is missing', async t => {
  const mixcloud = createMixcloud(async () => ({
    statusCode: 404,
    body: {
      error: {
        type: 'ResourceNotFoundException',
        message: 'User does not exist.'
      }
    }
  }))

  t.is(await mixcloud('zzqxnotarealuser98123'), undefined)
})

test('mixcloud reports a definitive miss as not found, so it is not retried through a proxy', async t => {
  let outcome
  const provider = createMixcloud(
    async () => ({
      statusCode: 200,
      body: {
        username: 'aaa_716',
        pictures: createPictures('defaults/users/v2/0.png')
      }
    }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await provider('aaa_716'), undefined)
  t.is(outcome.value, NOT_FOUND)
})

test('mixcloud reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  let outcome
  const provider = createMixcloud(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await provider('aaa_716'), undefined)
  t.true(outcome.error.blocked)
})
