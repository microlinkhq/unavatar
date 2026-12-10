'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/wattpad')

const { getAvatar, getAvatarUrl } = factory

const createWattpad = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const MISSING_USER_RESPONSE = {
  statusCode: 400,
  body: {
    error_code: 1014,
    error_type: 'NotFound',
    message: 'User not found'
  }
}

test('.getAvatarUrl builds the users API URL', t => {
  t.is(
    getAvatarUrl('Wattpad'),
    'https://www.wattpad.com/api/v3/users/Wattpad?fields=avatar'
  )
})

test('.getAvatarUrl strips a leading @', t => {
  t.is(
    getAvatarUrl('@Wattpad'),
    'https://www.wattpad.com/api/v3/users/Wattpad?fields=avatar'
  )
})

test('.getAvatarUrl encodes the username', t => {
  t.is(
    getAvatarUrl('foo/bar'),
    'https://www.wattpad.com/api/v3/users/foo%2Fbar?fields=avatar'
  )
})

test('.getAvatar upgrades the avatar to the largest size', t => {
  t.is(
    getAvatar({
      body: {
        avatar: 'https://img.wattpad.com/useravatar/Wattpad.128.838617.jpg'
      },
      NOT_FOUND
    }),
    'https://img.wattpad.com/useravatar/Wattpad.256.838617.jpg'
  )
})

test('.getAvatar only rewrites the size segment', t => {
  t.is(
    getAvatar({
      body: {
        avatar: 'https://img.wattpad.com/useravatar/user.42.128.973181.jpg'
      },
      NOT_FOUND
    }),
    'https://img.wattpad.com/useravatar/user.42.256.973181.jpg'
  )
})

test('.getAvatar treats stock default avatars as not found', t => {
  t.is(
    getAvatar({
      body: { avatar: 'https://img.wattpad.com/useravatar/f.128.jpg' },
      NOT_FOUND
    }),
    NOT_FOUND
  )
  t.is(
    getAvatar({
      body: { avatar: 'https://img.wattpad.com/useravatar/4.128.jpg' },
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats an empty avatar as not found', t => {
  t.is(getAvatar({ body: { avatar: '' }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats a body without avatar as an unexpected shape', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('wattpad resolves the avatar from the users API', async t => {
  const wattpad = createWattpad(async (url, opts) => {
    t.is(url, 'https://www.wattpad.com/api/v3/users/Wattpad?fields=avatar')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: {
        avatar: 'https://img.wattpad.com/useravatar/Wattpad.128.838617.jpg'
      }
    }
  })

  t.is(
    await wattpad('Wattpad'),
    'https://img.wattpad.com/useravatar/Wattpad.256.838617.jpg'
  )
})

test('wattpad returns undefined when the user is missing', async t => {
  const wattpad = createWattpad(async () => MISSING_USER_RESPONSE)

  t.is(await wattpad('missing'), undefined)
})

test('wattpad returns undefined for a default avatar', async t => {
  const wattpad = createWattpad(async () => ({
    statusCode: 200,
    body: { avatar: 'https://img.wattpad.com/useravatar/c.128.jpg' }
  }))

  t.is(await wattpad('Rayan1491'), undefined)
})

test('wattpad reports any other 4xx as a non-blocked miss', async t => {
  let outcome
  const wattpad = createWattpad(
    async () => ({ statusCode: 400, body: { error_type: 'BadRequest' } }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await wattpad('Wattpad'), undefined)
  t.false(outcome.error.blocked)
})

test('wattpad reports a definitive miss as not found, so it is not retried through a proxy', async t => {
  let outcome
  const provider = createWattpad(
    async () => MISSING_USER_RESPONSE,
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await provider('missing'), undefined)
  t.is(outcome.value, NOT_FOUND)
})

test('wattpad reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  let outcome
  const provider = createWattpad(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await provider('missing'), undefined)
  t.true(outcome.error.blocked)
})

test('wattpad reports a 410 Gone as not found, so it is not retried through a proxy', async t => {
  let outcome
  const provider = createWattpad(
    async () => ({ statusCode: 410, body: {} }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await provider('deleted'), undefined)
  t.is(outcome.value, NOT_FOUND)
})
