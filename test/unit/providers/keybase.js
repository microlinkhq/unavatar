'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/keybase')

const { getAvatar, getAvatarUrl } = factory

const createKeybase = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const attemptOf = async (got, input) => {
  let outcome
  const keybase = createKeybase(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await keybase(input)
  return outcome
}

const avatarUrl =
  'https://s3.amazonaws.com/keybase_processed_uploads/4c7cff041ee54c71fd25595898133505_360_360.jpg'

const userNotFound = {
  status: {
    code: 205,
    desc: 'zqxnotreal8812: user not found',
    name: 'NOT_FOUND'
  }
}

const invalidName = {
  status: {
    code: 100,
    desc: 'invalid name',
    fields: { username: 'invalid name' },
    name: 'INPUT_ERROR'
  }
}

const userWithoutPicture = {
  status: { code: 0, name: 'OK' },
  them: { id: '1cc3e3f4873fe269addd105167053d00' }
}

test('.getAvatarUrl builds single-user lookup URL', t => {
  t.is(
    getAvatarUrl('chris'),
    'https://keybase.io/_/api/1.0/user/lookup.json?username=chris&fields=pictures'
  )
})

test('.getAvatarUrl encodes input so it cannot add extra query params or users', t => {
  t.is(
    getAvatarUrl('chris,max&fields=basics'),
    'https://keybase.io/_/api/1.0/user/lookup.json?username=chris%2Cmax%26fields%3Dbasics&fields=pictures'
  )
})

test('.getAvatar treats a missing user, an invalid name or no picture as not found', t => {
  t.is(getAvatar({ body: userNotFound, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: invalidName, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: userWithoutPicture, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats any other status as empty', t => {
  t.is(
    getAvatar({
      body: { status: { code: 218, name: 'BAD_SESSION' } },
      NOT_FOUND
    }),
    undefined
  )
  t.is(getAvatar({ body: { status: { code: 0 } }, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('keybase resolves primary picture URL', async t => {
  const keybase = createKeybase(async (url, opts) => {
    t.is(
      url,
      'https://keybase.io/_/api/1.0/user/lookup.json?username=chris&fields=pictures'
    )
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: {
        status: { code: 0, name: 'OK' },
        them: {
          id: '23260c2ce19420f97b58d7d95b68ca00',
          pictures: { primary: { url: avatarUrl, source: null } }
        }
      }
    }
  })

  t.is(await keybase('chris'), avatarUrl)
})

test('keybase returns undefined when user is not found', async t => {
  const keybase = createKeybase(async () => ({
    statusCode: 200,
    body: userNotFound
  }))

  t.is(await keybase('zqxnotreal8812'), undefined)
})

test('keybase returns undefined when username is invalid', async t => {
  const keybase = createKeybase(async () => ({
    statusCode: 200,
    body: invalidName
  }))

  t.is(await keybase('not-a-valid-name'), undefined)
})

test('keybase returns undefined when user has no picture', async t => {
  const keybase = createKeybase(async () => ({
    statusCode: 200,
    body: userWithoutPicture
  }))

  t.is(await keybase('alice'), undefined)
})

test('keybase returns undefined on HTTP error', async t => {
  const keybase = createKeybase(async () => ({
    statusCode: 429,
    body: undefined
  }))

  t.is(await keybase('chris'), undefined)
})

test('keybase reports a missing user as not found, so it is not retried through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 200, body: userNotFound }),
    'zqxnotreal8812'
  )

  t.is(outcome.value, NOT_FOUND)
})

test('keybase reports a 429 as blocked, so onFetch can retry through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 429, body: undefined }),
    'chris'
  )

  t.true(outcome.error.blocked)
})
