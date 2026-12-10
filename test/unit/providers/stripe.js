'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/stripe')

const { getAvatar, getAvatarUrl } = factory

const createStripe = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const avatarUrl =
  'https://files.stripe.com/files/MDB8YWNjdF8xSEFIM1JMdUk0ZHF6SlpDfGZfbGl2ZV9LeG13OEo3MkEwU3M0ZHhWdWFncVliNmg00AIuYej04'

const PROFILE_ID = 'profile_61TWaTgtHqBYk4aLjA6TWaTgDvCQTp2tzWsZ2MK7E6L2'

test('.getAvatarUrl builds the business profile API URL', t => {
  t.is(
    getAvatarUrl('levelsio'),
    'https://api.stripe.com/v2/xauth_/network/business_profiles/levelsio'
  )
})

test('.getAvatarUrl strips a leading @', t => {
  t.is(
    getAvatarUrl('@levelsio'),
    'https://api.stripe.com/v2/xauth_/network/business_profiles/levelsio'
  )
})

test('.getAvatarUrl encodes the input', t => {
  t.is(
    getAvatarUrl('a b'),
    'https://api.stripe.com/v2/xauth_/network/business_profiles/a%20b'
  )
})

test('.getAvatar returns the branding icon', t => {
  t.is(
    getAvatar({
      body: { id: PROFILE_ID, branding: { icon: { original: avatarUrl } } },
      NOT_FOUND
    }),
    avatarUrl
  )
})

test('.getAvatar treats a profile without icon as not found', t => {
  t.is(getAvatar({ body: { id: PROFILE_ID }, NOT_FOUND }), NOT_FOUND)
  t.is(
    getAvatar({ body: { id: PROFILE_ID, branding: {} }, NOT_FOUND }),
    NOT_FOUND
  )
  t.is(
    getAvatar({
      body: { id: PROFILE_ID, branding: { icon: { original: null } } },
      NOT_FOUND
    }),
    NOT_FOUND
  )
  t.is(
    getAvatar({
      body: { id: PROFILE_ID, branding: { icon: { original: '' } } },
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats a body without profile id as an unexpected shape', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('stripe resolves the avatar from the business profile API', async t => {
  const stripe = createStripe(async (url, opts) => {
    t.is(
      url,
      'https://api.stripe.com/v2/xauth_/network/business_profiles/levelsio'
    )
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)
    t.is(opts.headers['Stripe-Version'], 'unsafe-development')

    return {
      statusCode: 200,
      body: { id: PROFILE_ID, branding: { icon: { original: avatarUrl } } }
    }
  })

  t.is(await stripe('@levelsio'), avatarUrl)
})

test('stripe returns undefined when the profile is missing', async t => {
  const stripe = createStripe(async () => ({
    statusCode: 404,
    body: {
      error: {
        code: 'not_found',
        message: 'Stripe business profile not found.'
      }
    }
  }))

  t.is(await stripe('missing'), undefined)
})

test('stripe returns undefined when the username is empty', async t => {
  const stripe = createStripe(async () => {
    t.fail('should not fetch')
  })

  t.is(await stripe(''), undefined)
  t.is(await stripe('@'), undefined)
})

test('stripe reports a definitive miss as not found, so it is not retried through a proxy', async t => {
  let outcome
  const provider = createStripe(
    async () => ({ statusCode: 404, body: { error: { code: 'not_found' } } }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await provider('missing'), undefined)
  t.is(outcome.value, NOT_FOUND)
})

test('stripe reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  let outcome
  const provider = createStripe(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await provider('missing'), undefined)
  t.true(outcome.error.blocked)
})
