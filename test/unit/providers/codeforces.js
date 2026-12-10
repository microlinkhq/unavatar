'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/codeforces')

const { getAvatarUrl, getAvatar } = factory

const createCodeforces = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const attemptOf = async (got, input) => {
  let outcome
  const codeforces = createCodeforces(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await codeforces(input)
  return outcome
}

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const missingHandle = {
  statusCode: 400,
  body: {
    status: 'FAILED',
    comment: 'handles: User with handle missing not found'
  }
}

const defaultPhotoBody = {
  status: 'OK',
  result: [
    {
      handle: 'test',
      titlePhoto: 'https://userpic.codeforces.org/no-title.jpg',
      avatar: 'https://userpic.codeforces.org/no-avatar.jpg'
    }
  ]
}

test('.getAvatarUrl builds encoded user.info API URL', t => {
  t.is(
    getAvatarUrl('tourist'),
    'https://codeforces.com/api/user.info?handles=tourist'
  )
  t.is(
    getAvatarUrl('a b'),
    'https://codeforces.com/api/user.info?handles=a%20b'
  )
})

test('.getAvatar returns undefined for a body without a user', t => {
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: { status: 'OK', result: [] }, NOT_FOUND }), undefined)
})

test('.getAvatar treats the default photo as not found', t => {
  t.is(getAvatar({ body: defaultPhotoBody, NOT_FOUND }), NOT_FOUND)
  t.is(
    getAvatar({ body: { result: [{ handle: 'test' }] }, NOT_FOUND }),
    NOT_FOUND
  )
})

test('.getAvatar serves titlePhoto through the codeforces.com userpic mirror', t => {
  t.is(
    getAvatar({
      body: {
        result: [
          {
            titlePhoto:
              'https://userpic.codeforces.org/422/title/50a270ed4a722867.jpg'
          }
        ]
      },
      NOT_FOUND
    }),
    'https://codeforces.com/userpic.codeforces.org/422/title/50a270ed4a722867.jpg'
  )
})

test('.getAvatar keeps titlePhoto hosted elsewhere untouched', t => {
  t.is(
    getAvatar({
      body: { result: [{ titlePhoto: 'https://example.com/photo.jpg' }] },
      NOT_FOUND
    }),
    'https://example.com/photo.jpg'
  )
})

test('codeforces resolves titlePhoto from user.info', async t => {
  const codeforces = createCodeforces(async (url, opts) => {
    t.is(url, 'https://codeforces.com/api/user.info?handles=tourist')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: {
        status: 'OK',
        result: [
          {
            handle: 'tourist',
            titlePhoto:
              'https://userpic.codeforces.org/422/title/50a270ed4a722867.jpg',
            avatar:
              'https://userpic.codeforces.org/422/avatar/2b5dbe87f0d859a2.jpg'
          }
        ]
      }
    }
  })

  t.is(
    await codeforces('tourist'),
    'https://codeforces.com/userpic.codeforces.org/422/title/50a270ed4a722867.jpg'
  )
})

test('codeforces returns undefined for the default photo', async t => {
  const codeforces = createCodeforces(async () => ({
    statusCode: 200,
    body: defaultPhotoBody
  }))

  t.is(await codeforces('test'), undefined)
})

test('codeforces returns undefined when handle is missing', async t => {
  const codeforces = createCodeforces(async () => missingHandle)

  t.is(await codeforces('missing'), undefined)
})

test('codeforces reports a missing handle as not found, so it is not retried through a proxy', async t => {
  const outcome = await attemptOf(async () => missingHandle, 'missing')

  t.is(outcome.value, NOT_FOUND)
})

test('codeforces reports the default photo as not found', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 200, body: defaultPhotoBody }),
    'test'
  )

  t.is(outcome.value, NOT_FOUND)
})

test('codeforces reports any other 400 as empty, so a proxy tier may retry it', async t => {
  const outcome = await attemptOf(
    async () => ({
      statusCode: 400,
      body: { status: 'FAILED', comment: 'Call limit exceeded' }
    }),
    'tourist'
  )

  t.false(outcome.error.blocked)
  t.is(outcome.error.code, 'empty_getter_result')
})

test('codeforces reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    'tourist'
  )

  t.true(outcome.error.blocked)
})

test('codeforces rejects multiple handles without calling the API', async t => {
  const codeforces = createCodeforces(async () => {
    t.fail('got should not be called')
  })

  t.is(await codeforces('tourist;test'), undefined)
})

test('.getAvatar treats a titlePhoto that is not a string as not found', t => {
  t.is(
    getAvatar({ body: { result: [{ titlePhoto: 42 }] }, NOT_FOUND }),
    NOT_FOUND
  )
})

for (const statusCode of [404, 410]) {
  test(`codeforces reports a ${statusCode} as not found`, async t => {
    const outcome = await attemptOf(
      async () => ({ statusCode, body: {} }),
      'tourist'
    )
    t.is(outcome.value, NOT_FOUND)
  })
}
