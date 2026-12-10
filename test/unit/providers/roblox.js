'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/roblox')

const { getAvatar, getThumbnailUrl, getUserId, parseInput } = factory

const createRoblox = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const USERS_API_URL = 'https://users.roblox.com/v1/usernames/users'
const THUMBNAIL_URL =
  'https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=156&size=720x720&format=Png&isCircular=false'
const IMAGE_URL =
  'https://t1.rbxcdn.com/30DAY-AvatarHeadshot-635A2AA0A87D473B6136800B5B86F761-Png'

const completedThumbnail = {
  statusCode: 200,
  body: {
    data: [
      {
        targetId: 156,
        state: 'Completed',
        imageUrl: IMAGE_URL,
        version: 'TN3'
      }
    ]
  }
}

test('.parseInput treats bare input as a username', t => {
  t.deepEqual(parseInput('builderman'), {
    type: 'username',
    value: 'builderman'
  })
  t.deepEqual(parseInput('123'), { type: 'username', value: '123' })
})

test('.parseInput reads an id: prefix as a user id', t => {
  t.deepEqual(parseInput('id:156'), { type: 'id', value: '156' })
})

test('.getThumbnailUrl builds the 720x720 headshot URL', t => {
  t.is(getThumbnailUrl(156), THUMBNAIL_URL)
})

test('.getAvatar returns imageUrl for a completed thumbnail', t => {
  t.is(getAvatar({ body: completedThumbnail.body, NOT_FOUND }), IMAGE_URL)
})

test('.getAvatar treats an unknown user or a moderated thumbnail as not found', t => {
  t.is(getAvatar({ body: { data: [] }, NOT_FOUND }), NOT_FOUND)
  t.is(
    getAvatar({
      body: { data: [{ state: 'Blocked', imageUrl: '' }] },
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats pending or unexpected thumbnails as empty', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(
    getAvatar({
      body: { data: [{ state: 'Pending', imageUrl: IMAGE_URL }] },
      NOT_FOUND
    }),
    undefined
  )
  t.is(
    getAvatar({
      body: { data: [{ state: 'Completed', imageUrl: '' }] },
      NOT_FOUND
    }),
    undefined
  )
})

test('.getUserId reads the user id, or not found for an unknown username', t => {
  t.is(getUserId({ body: { data: [{ id: 156 }] }, NOT_FOUND }), 156)
  t.is(getUserId({ body: { data: [] }, NOT_FOUND }), NOT_FOUND)
  t.is(getUserId({ body: {}, NOT_FOUND }), undefined)
  t.is(getUserId({ body: { data: [{ id: 'x' }] }, NOT_FOUND }), undefined)
})

test('roblox resolves a username to its headshot', async t => {
  const calls = []
  const roblox = createRoblox(async (url, opts) => {
    calls.push(url)
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    if (url === USERS_API_URL) {
      t.is(opts.method, 'POST')
      t.deepEqual(opts.json, {
        usernames: ['builderman'],
        excludeBannedUsers: true
      })
      return {
        statusCode: 200,
        body: { data: [{ requestedUsername: 'builderman', id: 156 }] }
      }
    }

    return completedThumbnail
  })

  t.is(await roblox('builderman'), IMAGE_URL)
  t.deepEqual(calls, [USERS_API_URL, THUMBNAIL_URL])
})

test('roblox skips the username lookup for an id: input', async t => {
  const calls = []
  const roblox = createRoblox(async url => {
    calls.push(url)
    return completedThumbnail
  })

  t.is(await roblox('id:156'), IMAGE_URL)
  t.deepEqual(calls, [THUMBNAIL_URL])
})

test('roblox returns undefined for a missing username', async t => {
  const calls = []
  const roblox = createRoblox(async url => {
    calls.push(url)
    return { statusCode: 200, body: { data: [] } }
  })

  t.is(await roblox('zzqx_no_such_user_9f3k2'), undefined)
  t.deepEqual(calls, [USERS_API_URL])
})

test('roblox returns undefined when the username lookup fails', async t => {
  const roblox = createRoblox(async () => ({
    statusCode: 429,
    body: { errors: [{ code: 0, message: 'Too many requests' }] }
  }))

  t.is(await roblox('builderman'), undefined)
})

test('roblox returns undefined for a non-numeric id: input', async t => {
  const calls = []
  const roblox = createRoblox(async url => {
    calls.push(url)
    return completedThumbnail
  })

  t.is(await roblox('id:builderman'), undefined)
  t.is(await roblox('id:'), undefined)
  t.deepEqual(calls, [])
})

test('roblox returns undefined when the thumbnail is not completed', async t => {
  const roblox = createRoblox(async () => ({
    statusCode: 200,
    body: { data: [{ targetId: 156, state: 'Pending', imageUrl: null }] }
  }))

  t.is(await roblox('id:156'), undefined)
})

test('roblox returns undefined for an unknown user id', async t => {
  const roblox = createRoblox(async () => ({
    statusCode: 200,
    body: { data: [] }
  }))

  t.is(await roblox('id:999999999999'), undefined)
})

test('roblox reports an unknown username as not found, so it is not retried through a proxy', async t => {
  let outcome
  const roblox = createRoblox(
    async () => ({ statusCode: 200, body: { data: [] } }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  await roblox('zzqx_no_such_user_9f3k2')
  t.is(outcome.value, NOT_FOUND)
})

test('roblox reports an unknown user id as not found', async t => {
  let outcome
  const roblox = createRoblox(
    async () => ({ statusCode: 200, body: { data: [] } }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  await roblox('id:999999999999')
  t.is(outcome.value, NOT_FOUND)
})

for (const blockedUrl of [USERS_API_URL, THUMBNAIL_URL]) {
  test(`roblox reports a 403 on ${
    new URL(blockedUrl).hostname
  } as blocked`, async t => {
    let outcome
    const roblox = createRoblox(
      async url =>
        url === blockedUrl
          ? { statusCode: 403, body: CLOUDFLARE_CHALLENGE }
          : url === USERS_API_URL
            ? { statusCode: 200, body: { data: [{ id: 156 }] } }
            : completedThumbnail,
      async ({ attempt }) => {
        outcome = await captureAttempt({ attempt })
        return undefined
      }
    )

    t.is(await roblox('builderman'), undefined)
    t.true(outcome.error.blocked)
  })
}

test('roblox reports a 429 on the username lookup as blocked', async t => {
  let outcome
  const roblox = createRoblox(
    async () => ({
      statusCode: 429,
      body: { errors: [{ code: 0, message: 'Too many requests' }] }
    }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  await roblox('builderman')
  t.true(outcome.error.blocked)
  t.is(outcome.error.statusCode, 429)
})

const robloxOutcome = async (got, input) => {
  let outcome
  const roblox = createRoblox(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await roblox(input)
  return outcome
}

test('roblox escalates a username lookup that answers 5xx instead of reporting not found', async t => {
  const outcome = await robloxOutcome(
    async () => ({ statusCode: 503, body: {} }),
    'builderman'
  )

  t.is(outcome.error.code, 'empty_getter_result')
})

test('roblox escalates a thumbnail lookup that answers 5xx instead of reporting not found', async t => {
  const outcome = await robloxOutcome(
    async () => ({ statusCode: 503, body: {} }),
    'id:156'
  )

  t.is(outcome.error.code, 'empty_getter_result')
})

for (const statusCode of [404, 410]) {
  test(`roblox reports a ${statusCode} username lookup as not found`, async t => {
    const outcome = await robloxOutcome(
      async () => ({ statusCode, body: {} }),
      'builderman'
    )
    t.is(outcome.value, NOT_FOUND)
  })

  test(`roblox reports a ${statusCode} thumbnail lookup as not found`, async t => {
    const outcome = await robloxOutcome(
      async () => ({ statusCode, body: {} }),
      'id:156'
    )
    t.is(outcome.value, NOT_FOUND)
  })
}
