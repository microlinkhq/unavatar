'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/dailymotion')

const { getAvatarUrl, getAvatar } = factory

const createDailymotion = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const attemptOf = async (got, input) => {
  let outcome
  const dailymotion = createDailymotion(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await dailymotion(input)
  return outcome
}

const CUSTOM_AVATAR_URL = 'https://s2.dmcdn.net/u/QIeO1gofn-FZXxQ2/720x720'
const DEFAULT_AVATAR_URL = 'https://s2.dmcdn.net/d/5000002HraHpp/720x720'

const missingUser = {
  statusCode: 404,
  body: {
    error: {
      code: 404,
      type: 'not_found',
      message: "Can't find object user for `id' parameter"
    }
  }
}

test('.getAvatarUrl builds the encoded user API URL', t => {
  t.is(
    getAvatarUrl('dailymotion'),
    'https://api.dailymotion.com/user/dailymotion?fields=avatar_720_url'
  )
  t.is(
    getAvatarUrl('foo/bar'),
    'https://api.dailymotion.com/user/foo%2Fbar?fields=avatar_720_url'
  )
})

test('.getAvatar returns a custom avatar', t => {
  t.is(
    getAvatar({ body: { avatar_720_url: CUSTOM_AVATAR_URL }, NOT_FOUND }),
    CUSTOM_AVATAR_URL
  )
})

test('.getAvatar treats the default placeholder as not found on any CDN shard', t => {
  t.is(
    getAvatar({ body: { avatar_720_url: DEFAULT_AVATAR_URL }, NOT_FOUND }),
    NOT_FOUND
  )
  t.is(
    getAvatar({
      body: { avatar_720_url: 'https://s1.dmcdn.net/d/5000002HraHpp/720x720' },
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats an empty avatar field as not found', t => {
  t.is(getAvatar({ body: { avatar_720_url: '' }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { avatar_720_url: null }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats a body without the avatar field as empty', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('dailymotion resolves the avatar from the user API', async t => {
  const dailymotion = createDailymotion(async (url, opts) => {
    t.is(
      url,
      'https://api.dailymotion.com/user/dailymotion?fields=avatar_720_url'
    )
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)
    return { statusCode: 200, body: { avatar_720_url: CUSTOM_AVATAR_URL } }
  })

  t.is(await dailymotion('dailymotion'), CUSTOM_AVATAR_URL)
})

test('dailymotion returns undefined for a user with the default avatar', async t => {
  const dailymotion = createDailymotion(async () => ({
    statusCode: 200,
    body: { avatar_720_url: DEFAULT_AVATAR_URL }
  }))

  t.is(await dailymotion('alex_smk600'), undefined)
})

test('dailymotion returns undefined when the user is missing', async t => {
  const dailymotion = createDailymotion(async () => missingUser)

  t.is(await dailymotion('asdkjqwhezxqq9182'), undefined)
})

test('dailymotion reports a missing user or default avatar as not found, so it is not retried through a proxy', async t => {
  t.is(
    (await attemptOf(async () => missingUser, 'asdkjqwhezxqq9182')).value,
    NOT_FOUND
  )
  t.is(
    (
      await attemptOf(
        async () => ({
          statusCode: 200,
          body: { avatar_720_url: DEFAULT_AVATAR_URL }
        }),
        'alex_smk600'
      )
    ).value,
    NOT_FOUND
  )
})

test('dailymotion reports a 403 as blocked, so onFetch can retry through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 403, body: {} }),
    'dailymotion'
  )

  t.true(outcome.error.blocked)
})

test('.getAvatar treats a body that is not an object as empty instead of throwing', t => {
  for (const body of [true, 1, 'text', null]) {
    t.is(getAvatar({ body, NOT_FOUND }), undefined)
  }
})
