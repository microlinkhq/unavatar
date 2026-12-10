'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/duolingo')

const { getAvatar, getAvatarUrl } = factory

const createDuolingo = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const attemptOf = async (got, input) => {
  let outcome
  const duolingo = createDuolingo(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await duolingo(input)
  return outcome
}

const renderedPicture =
  '//d3gq3s1iyyx31w.cloudfront.net/static/render/bg/BackgroundColor-15/Body-1/Nose%20Piercing-0/SkinTone-2'

const defaultPicture = '//simg-ssl.duolingo.com/avatar/default_2'

test('.getAvatarUrl builds the users API URL with an encoded username', t => {
  t.is(
    getAvatarUrl('luis'),
    'https://www.duolingo.com/2017-06-30/users?username=luis&fields=users%7Bpicture%7D'
  )
  t.is(
    getAvatarUrl('a b&c'),
    'https://www.duolingo.com/2017-06-30/users?username=a+b%26c&fields=users%7Bpicture%7D'
  )
})

test('.getAvatar resolves a protocol-relative picture at the largest size', t => {
  t.is(
    getAvatar({ body: { users: [{ picture: renderedPicture }] }, NOT_FOUND }),
    'https://d3gq3s1iyyx31w.cloudfront.net/static/render/bg/BackgroundColor-15/Body-1/Nose%20Piercing-0/SkinTone-2/xxlarge'
  )
})

test('.getAvatar keeps an absolute picture URL and a trailing slash', t => {
  t.is(
    getAvatar({
      body: {
        users: [
          { picture: 'https://simg-ssl.duolingo.com/ssr-avatars/1/SSR-abc/' }
        ]
      },
      NOT_FOUND
    }),
    'https://simg-ssl.duolingo.com/ssr-avatars/1/SSR-abc/xxlarge'
  )
})

test('.getAvatar treats the default avatar placeholder as not found', t => {
  t.is(
    getAvatar({ body: { users: [{ picture: defaultPicture }] }, NOT_FOUND }),
    NOT_FOUND
  )
  t.is(
    getAvatar({
      body: {
        users: [{ picture: '//simg-ssl.duolingo.com/avatar/default_1' }]
      },
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats a missing user or empty picture as not found', t => {
  t.is(getAvatar({ body: { users: [] }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { users: [{ picture: '' }] }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { users: [{}] }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats a body without users as empty', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('duolingo resolves the avatar from the users API', async t => {
  const duolingo = createDuolingo(async (url, opts) => {
    t.is(
      url,
      'https://www.duolingo.com/2017-06-30/users?username=luis&fields=users%7Bpicture%7D'
    )
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return { statusCode: 200, body: { users: [{ picture: renderedPicture }] } }
  })

  t.is(
    await duolingo('luis'),
    'https://d3gq3s1iyyx31w.cloudfront.net/static/render/bg/BackgroundColor-15/Body-1/Nose%20Piercing-0/SkinTone-2/xxlarge'
  )
})

test('duolingo returns undefined when the user does not exist', async t => {
  const duolingo = createDuolingo(async () => ({
    statusCode: 200,
    body: { users: [] }
  }))

  t.is(await duolingo('zzqqxx_not_a_user_9871234'), undefined)
})

test('duolingo returns undefined when the user has the default avatar', async t => {
  const duolingo = createDuolingo(async () => ({
    statusCode: 200,
    body: { users: [{ picture: defaultPicture }] }
  }))

  t.is(await duolingo('kikobeats'), undefined)
})

test('duolingo returns undefined on an HTTP error', async t => {
  const duolingo = createDuolingo(async () => ({
    statusCode: 429,
    body: undefined
  }))

  t.is(await duolingo('luis'), undefined)
})

test('duolingo reports a missing user or default avatar as not found, so it is not retried through a proxy', async t => {
  t.is(
    (
      await attemptOf(
        async () => ({ statusCode: 200, body: { users: [] } }),
        'zzqqxx_not_a_user_9871234'
      )
    ).value,
    NOT_FOUND
  )
  t.is(
    (
      await attemptOf(
        async () => ({
          statusCode: 200,
          body: { users: [{ picture: defaultPicture }] }
        }),
        'kikobeats'
      )
    ).value,
    NOT_FOUND
  )
})

test('duolingo reports a 429 as blocked, so onFetch can retry through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 429, body: undefined }),
    'luis'
  )

  t.true(outcome.error.blocked)
})
