'use strict'

const { default: test } = require('ava')

const { NOT_FOUND } = require('../helpers/create-api-provider')
const resolveFirstAvatar = require('../../../src/util/first-avatar')

const USER_URL = 'https://api.example.com/users/kiko'
const ORG_URL = 'https://api.example.com/orgs/kiko'
const AVATAR_URL = 'https://cdn.example.com/kiko.png'

const getAvatar = body => {
  if (body?.id === undefined) return undefined
  return body.avatar || NOT_FOUND
}

const resolveWith = async responses => {
  const requested = []
  const request = async url => {
    requested.push(url)
    return responses[url]
  }
  const result = await resolveFirstAvatar({
    request,
    urls: [USER_URL, ORG_URL],
    getAvatar,
    NOT_FOUND
  })
  return { result, requested }
}

const avatar = { statusCode: 200, body: { id: 1, avatar: AVATAR_URL } }
const noAvatar = { statusCode: 200, body: { id: 1 } }
const missing = { statusCode: 404, body: {} }
const gone = { statusCode: 410, body: {} }
const unavailable = { statusCode: 503, body: {} }
const unexpected = { statusCode: 200, body: {} }

test('returns the first avatar and skips the later lookups', async t => {
  const { result, requested } = await resolveWith({
    [USER_URL]: avatar,
    [ORG_URL]: unavailable
  })

  t.is(result, AVATAR_URL)
  t.deepEqual(requested, [USER_URL])
})

test('falls back to the next lookup when the first has no avatar', async t => {
  for (const first of [missing, noAvatar, unavailable, unexpected]) {
    const { result, requested } = await resolveWith({
      [USER_URL]: first,
      [ORG_URL]: avatar
    })

    t.is(result, AVATAR_URL)
    t.deepEqual(requested, [USER_URL, ORG_URL])
  }
})

test('is a definitive miss only when every lookup is a definitive miss', async t => {
  for (const [first, second] of [
    [missing, noAvatar],
    [gone, missing]
  ]) {
    const { result } = await resolveWith({
      [USER_URL]: first,
      [ORG_URL]: second
    })
    t.is(result, NOT_FOUND)
  }
})

test('stays open to a proxy retry when any lookup was inconclusive', async t => {
  for (const [first, second] of [
    [unavailable, missing],
    [missing, unavailable],
    [unexpected, noAvatar],
    [noAvatar, unexpected]
  ]) {
    const { result } = await resolveWith({
      [USER_URL]: first,
      [ORG_URL]: second
    })
    t.is(result, undefined)
  }
})
