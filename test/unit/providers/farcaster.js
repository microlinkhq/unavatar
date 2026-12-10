'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/farcaster')

const { getAvatar, getAvatarUrl, parseInput } = factory

const createFarcaster = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const attemptOf = async (got, input) => {
  let outcome
  const farcaster = createFarcaster(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await farcaster(input)
  return outcome
}

const avatarUrl =
  'https://imagedelivery.net/BXluQx4ige9GuW0Ia56BHw/bc698287-5adc-4cc5-a503-de16963ed900/original'

const userBody = {
  result: { user: { username: 'dwr', pfp: { url: avatarUrl } } }
}

const missingUser = {
  statusCode: 404,
  body: {
    errors: [{ message: 'No FID associated with username zzqxnotreal9' }]
  }
}

const invalidUsername = {
  statusCode: 400,
  body: {
    errors: [
      {
        instancePath: '/username',
        keyword: 'pattern',
        message:
          'must match pattern "^[0-9a-z][0-9a-z-]{0,15}(\\.eth|\\.base\\.eth)?$"'
      }
    ]
  }
}

test('.parseInput strips a leading @, whitespace, and lowercases', t => {
  t.is(parseInput('dwr'), 'dwr')
  t.is(parseInput('@dwr'), 'dwr')
  t.is(parseInput('  @DWR '), 'dwr')
  t.is(parseInput('vitalik.eth'), 'vitalik.eth')
  t.is(parseInput('jesse.base.eth'), 'jesse.base.eth')
})

test('.getAvatarUrl builds the user-by-username API URL', t => {
  t.is(
    getAvatarUrl('@dwr'),
    'https://api.warpcast.com/v2/user-by-username?username=dwr'
  )
  t.is(
    getAvatarUrl('vitalik.eth'),
    'https://api.warpcast.com/v2/user-by-username?username=vitalik.eth'
  )
})

test('.getAvatarUrl encodes the username', t => {
  t.is(
    getAvatarUrl('a&b=c'),
    'https://api.warpcast.com/v2/user-by-username?username=a%26b%3Dc'
  )
})

test('.getAvatar returns the pfp url', t => {
  t.is(getAvatar({ body: userBody, NOT_FOUND }), avatarUrl)
})

test('.getAvatar treats a user without pfp as not found', t => {
  for (const user of [
    {},
    { pfp: {} },
    { pfp: { url: '' } },
    { pfp: { url: null } }
  ]) {
    t.is(getAvatar({ body: { result: { user } }, NOT_FOUND }), NOT_FOUND)
  }
})

test('.getAvatar treats a body without a user as empty', t => {
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
})

test('farcaster resolves the avatar from the Warpcast API', async t => {
  const farcaster = createFarcaster(async (url, opts) => {
    t.is(url, 'https://api.warpcast.com/v2/user-by-username?username=dwr')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return { statusCode: 200, body: userBody }
  })

  t.is(await farcaster('@DWR'), avatarUrl)
})

test('farcaster returns undefined when the username does not exist', async t => {
  const farcaster = createFarcaster(async () => missingUser)

  t.is(await farcaster('zzqxnotreal9'), undefined)
})

test('farcaster returns undefined when the username is invalid', async t => {
  const farcaster = createFarcaster(async () => invalidUsername)

  t.is(await farcaster('bad_name'), undefined)
})

test('farcaster reports a missing or invalid username as not found, so it is not retried through a proxy', async t => {
  t.is(
    (await attemptOf(async () => missingUser, 'zzqxnotreal9')).value,
    NOT_FOUND
  )
  t.is(
    (await attemptOf(async () => invalidUsername, 'bad_name')).value,
    NOT_FOUND
  )
})

test('farcaster reports a 403 as blocked, so onFetch can retry through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 403, body: {} }),
    'dwr'
  )

  t.true(outcome.error.blocked)
})

test('farcaster escalates a 5xx instead of reporting not found', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 503, body: {} }),
    'dwr'
  )

  t.is(outcome.error.code, 'empty_getter_result')
})

test('farcaster reports a 410 Gone as not found, so it is not retried through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 410, body: {} }),
    'gone'
  )

  t.is(outcome.value, NOT_FOUND)
})
