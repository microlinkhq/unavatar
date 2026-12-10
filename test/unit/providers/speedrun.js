'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/speedrun')

const { getAvatarUrl, getAvatar } = factory

const createSpeedrun = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const withImage = uri => ({ data: { assets: { image: { uri } } } })

test('.getAvatarUrl builds encoded user API URL', t => {
  t.is(getAvatarUrl('cheese'), 'https://www.speedrun.com/api/v1/users/cheese')
  t.is(getAvatarUrl('a/b?c'), 'https://www.speedrun.com/api/v1/users/a%2Fb%3Fc')
})

test('.getAvatar adds a file extension to the image path', t => {
  t.is(
    getAvatar({
      body: withImage(
        'https://www.speedrun.com/static/user/v814mkp8/image?v=577e769'
      ),
      NOT_FOUND
    }),
    'https://www.speedrun.com/static/user/v814mkp8/image.png?v=577e769'
  )
})

test('.getAvatar keeps an existing file extension', t => {
  t.is(
    getAvatar({
      body: withImage(
        'https://www.speedrun.com/static/user/v814mkp8/image.jpg?v=1'
      ),
      NOT_FOUND
    }),
    'https://www.speedrun.com/static/user/v814mkp8/image.jpg?v=1'
  )
})

test('.getAvatar ignores the icon when there is no profile image', t => {
  t.is(
    getAvatar({
      body: {
        data: {
          assets: {
            icon: {
              uri: 'https://www.speedrun.com/static/user/qjne76wj/icon?v=de59833'
            },
            image: { uri: null }
          }
        }
      },
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats a body without data as an unexpected shape', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('speedrun resolves the profile image from the user API', async t => {
  const speedrun = createSpeedrun(async (url, opts) => {
    t.is(url, 'https://www.speedrun.com/api/v1/users/Niftski')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: {
        data: {
          id: 'qjne76wj',
          assets: {
            icon: {
              uri: 'https://www.speedrun.com/static/user/qjne76wj/icon?v=de59833'
            },
            supporterIcon: null,
            image: {
              uri: 'https://www.speedrun.com/static/user/qjne76wj/image?v=50685a6'
            }
          }
        }
      }
    }
  })

  t.is(
    await speedrun('Niftski'),
    'https://www.speedrun.com/static/user/qjne76wj/image.png?v=50685a6'
  )
})

const NO_IMAGE_BODY = {
  data: {
    id: 'v815d1pj',
    assets: {
      icon: { uri: null },
      supporterIcon: null,
      image: { uri: null }
    }
  }
}

test('speedrun returns undefined when user has no image', async t => {
  const speedrun = createSpeedrun(async () => ({
    statusCode: 200,
    body: NO_IMAGE_BODY
  }))

  t.is(await speedrun('cheese05'), undefined)
})

test('speedrun returns undefined when user is missing', async t => {
  const speedrun = createSpeedrun(async () => ({
    statusCode: 404,
    body: {
      status: 404,
      message: 'User zzzunavatarnope123 could not be found.'
    }
  }))

  t.is(await speedrun('zzzunavatarnope123'), undefined)
})

test('speedrun reports a definitive miss as not found, so it is not retried through a proxy', async t => {
  let outcome
  const provider = createSpeedrun(
    async () => ({ statusCode: 200, body: NO_IMAGE_BODY }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await provider('cheese05'), undefined)
  t.is(outcome.value, NOT_FOUND)
})

test('speedrun reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  let outcome
  const provider = createSpeedrun(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await provider('cheese05'), undefined)
  t.true(outcome.error.blocked)
})

test('.getAvatar treats an image uri that is not a string as not found', t => {
  t.is(getAvatar({ body: withImage(42), NOT_FOUND }), NOT_FOUND)
})
