'use strict'

const { default: test } = require('ava')

const constants = require('../../../src/constant')
const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/devto')

const { parseInput, getUserAvatarUrl, getOrganizationAvatarUrl, getAvatar } =
  factory
const BEN_PROFILE_IMAGE =
  'https://media2.dev.to/dynamic/image/width=320,height=320,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fuser%2Fprofile_image%2F1%2Fbabb96d0-9cd2-49bc-a412-2dc4caf94c2a.png'
const BEN_ORIGINAL_IMAGE =
  'https://dev-to-uploads.s3.us-east-2.amazonaws.com/uploads/user/profile_image/1/babb96d0-9cd2-49bc-a412-2dc4caf94c2a.png'
const BEN_AVATAR_IMAGE =
  'https://media2.dev.to/dynamic/image/width=400,height=400,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fuser%2Fprofile_image%2F1%2Fbabb96d0-9cd2-49bc-a412-2dc4caf94c2a.png'

const DEVTEAM_PROFILE_IMAGE =
  'https://media2.dev.to/dynamic/image/width=640,height=640,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Forganization%2Fprofile_image%2F1%2Fd908a186-5651-4a5a-9f76-15200bc6801f.jpg'
const DEVTEAM_AVATAR_IMAGE =
  'https://media2.dev.to/dynamic/image/width=400,height=400,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Forganization%2Fprofile_image%2F1%2Fd908a186-5651-4a5a-9f76-15200bc6801f.jpg'

const PLACEHOLDER_ORIGINAL_IMAGE =
  'https://thepracticaldev.s3.amazonaws.com/i/99mvlsfu5tfj9m7ku25d.png'
const PLACEHOLDER_PROFILE_IMAGE =
  'https://media2.dev.to/dynamic/image/width=320,height=320,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F99mvlsfu5tfj9m7ku25d.png'

const MISSING_RESPONSE = {
  statusCode: 404,
  body: { error: 'not found', status: 404 }
}

const createGot = responses => {
  const calls = []
  const got = async (url, opts) => {
    calls.push({ url, opts })
    return responses[url] ?? MISSING_RESPONSE
  }
  got.calls = calls
  return got
}

const createDevto = (got, onFetch) =>
  factory(createApiProviderCtx({ constants, got, onFetch }))

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

test('.parseInput strips @ and lowercases', t => {
  t.is(parseInput('@Ben'), 'ben')
  t.is(parseInput(' kikobeats '), 'kikobeats')
})

test('.getUserAvatarUrl builds encoded by_username API URL', t => {
  t.is(getUserAvatarUrl('ben'), 'https://dev.to/api/users/by_username?url=ben')
  t.is(
    getUserAvatarUrl('a/b?c'),
    'https://dev.to/api/users/by_username?url=a%2Fb%3Fc'
  )
})

test('.getOrganizationAvatarUrl builds encoded organization API URL', t => {
  t.is(
    getOrganizationAvatarUrl('devteam'),
    'https://dev.to/api/organizations/devteam'
  )
  t.is(
    getOrganizationAvatarUrl('a/b'),
    'https://dev.to/api/organizations/a%2Fb'
  )
})

const SIZE = constants.AVATAR_SIZE

const account = profileImage => ({
  username: 'ben',
  profile_image: profileImage
})

test('.getAvatar requests the resize wrapper at the given size', t => {
  t.is(
    getAvatar({ body: account(BEN_PROFILE_IMAGE), size: SIZE, NOT_FOUND }),
    BEN_AVATAR_IMAGE
  )
  t.is(
    getAvatar({ body: account(DEVTEAM_PROFILE_IMAGE), size: SIZE, NOT_FOUND }),
    DEVTEAM_AVATAR_IMAGE
  )
})

test('.getAvatar keeps URLs that are not resize wrappers', t => {
  t.is(
    getAvatar({ body: account(BEN_ORIGINAL_IMAGE), size: SIZE, NOT_FOUND }),
    BEN_ORIGINAL_IMAGE
  )
})

test('.getAvatar treats the default placeholder as not found', t => {
  t.is(
    getAvatar({
      body: account(PLACEHOLDER_PROFILE_IMAGE),
      size: SIZE,
      NOT_FOUND
    }),
    NOT_FOUND
  )
  t.is(
    getAvatar({
      body: account(PLACEHOLDER_ORIGINAL_IMAGE),
      size: SIZE,
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats an account without a profile image as not found', t => {
  t.is(
    getAvatar({ body: { username: 'ben' }, size: SIZE, NOT_FOUND }),
    NOT_FOUND
  )
  t.is(getAvatar({ body: account(''), size: SIZE, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar leaves a body that is not an account unrecognized', t => {
  for (const body of [undefined, null, {}, '<html></html>']) {
    t.is(getAvatar({ body, size: SIZE, NOT_FOUND }), undefined)
  }
})

test('devto resolves the user avatar at AVATAR_SIZE', async t => {
  const got = createGot({
    'https://dev.to/api/users/by_username?url=ben': {
      statusCode: 200,
      body: { username: 'ben', profile_image: BEN_PROFILE_IMAGE }
    }
  })

  t.is(await createDevto(got)('@Ben'), BEN_AVATAR_IMAGE)
  t.deepEqual(
    got.calls.map(({ url }) => url),
    ['https://dev.to/api/users/by_username?url=ben']
  )
  t.is(got.calls[0].opts.responseType, 'json')
  t.false(got.calls[0].opts.throwHttpErrors)
})

test('devto falls back to organizations', async t => {
  const got = createGot({
    'https://dev.to/api/organizations/devteam': {
      statusCode: 200,
      body: { username: 'devteam', profile_image: DEVTEAM_PROFILE_IMAGE }
    }
  })

  t.is(await createDevto(got)('devteam'), DEVTEAM_AVATAR_IMAGE)
  t.deepEqual(
    got.calls.map(({ url }) => url),
    [
      'https://dev.to/api/users/by_username?url=devteam',
      'https://dev.to/api/organizations/devteam'
    ]
  )
})

test('devto returns undefined for a user with the default placeholder', async t => {
  const got = createGot({
    'https://dev.to/api/users/by_username?url=gokulkakde': {
      statusCode: 200,
      body: { username: 'gokulkakde', profile_image: PLACEHOLDER_PROFILE_IMAGE }
    }
  })

  t.is(await createDevto(got)('gokulkakde'), undefined)
})

test('devto returns undefined when neither user nor organization exist', async t => {
  const got = createGot({})

  t.is(await createDevto(got)('thisuserdoesnotexist-xyz-12345'), undefined)
  t.is(got.calls.length, 2)
})

test('devto reports a missing user and organization as not found, so it is not retried through a proxy', async t => {
  let outcome
  const devto = createDevto(createGot({}), async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })

  await devto('thisuserdoesnotexist-xyz-12345')
  t.is(outcome.value, NOT_FOUND)
})

test('devto reports a placeholder user without organization as not found', async t => {
  let outcome
  const got = createGot({
    'https://dev.to/api/users/by_username?url=gokulkakde': {
      statusCode: 200,
      body: { username: 'gokulkakde', profile_image: PLACEHOLDER_PROFILE_IMAGE }
    }
  })
  const devto = createDevto(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })

  await devto('gokulkakde')
  t.is(outcome.value, NOT_FOUND)
})

test('devto leaves a server error on the user lookup open to a proxy retry', async t => {
  let outcome
  const got = createGot({
    'https://dev.to/api/users/by_username?url=ben': {
      statusCode: 500,
      body: { error: 'internal' }
    }
  })
  const devto = createDevto(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return undefined
  })

  await devto('ben')
  t.false(outcome.error.blocked)
  t.is(outcome.error.code, 'empty_getter_result')
})

for (const [label, url] of [
  ['user', 'https://dev.to/api/users/by_username?url=ben'],
  ['organization', 'https://dev.to/api/organizations/ben']
]) {
  test(`devto reports a 403 challenge on the ${label} lookup as blocked`, async t => {
    let outcome
    const got = createGot({
      [url]: { statusCode: 403, body: CLOUDFLARE_CHALLENGE }
    })
    const devto = createDevto(got, async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    })

    t.is(await devto('ben'), undefined)
    t.true(outcome.error.blocked)
  })
}
