'use strict'

const httpStatus = require('../util/http-status')
const stringify = require('../util/stringify')

const USERS_API_URL = 'https://users.roblox.com/v1/usernames/users'
const THUMBNAILS_API_URL =
  'https://thumbnails.roblox.com/v1/users/avatar-headshot'
const THUMBNAIL_SIZE = '720x720'
const THUMBNAIL_COMPLETED_STATE = 'Completed'
const THUMBNAIL_BLOCKED_STATE = 'Blocked'
const USER_ID_PREFIX = 'id:'
const USER_ID_RE = /^\d+$/

const parseInput = input =>
  input.startsWith(USER_ID_PREFIX)
    ? { type: 'id', value: input.slice(USER_ID_PREFIX.length) }
    : { type: 'username', value: input }

const getThumbnailUrl = userId =>
  `${THUMBNAILS_API_URL}?${stringify({
    userIds: userId,
    size: THUMBNAIL_SIZE,
    format: 'Png',
    isCircular: false
  })}`

const isUserId = value => USER_ID_RE.test(String(value ?? ''))

const getAvatar = ({ body, NOT_FOUND }) => {
  const data = body?.data
  if (Array.isArray(data) && data.length === 0) return NOT_FOUND
  const thumbnail = data?.[0]
  if (thumbnail?.state === THUMBNAIL_BLOCKED_STATE) return NOT_FOUND
  if (thumbnail?.state !== THUMBNAIL_COMPLETED_STATE) return
  const pic = thumbnail.imageUrl
  return typeof pic === 'string' && pic ? pic : undefined
}

const getUserId = ({ body, NOT_FOUND }) => {
  const data = body?.data
  if (Array.isArray(data) && data.length === 0) return NOT_FOUND
  const userId = data?.[0]?.id
  return isUserId(userId) ? userId : undefined
}

const getAvatarUrl = input => {
  const { type, value } = parseInput(input)
  if (type === 'username') return USERS_API_URL
  return isUserId(value) ? getThumbnailUrl(value) : undefined
}

const factory = ({ createApiProvider, NOT_FOUND }) => {
  const lookupUserId = async ({ request, username }) => {
    const { body, statusCode } = await request(USERS_API_URL, {
      method: 'POST',
      json: { usernames: [username], excludeBannedUsers: true }
    })
    if (httpStatus.isMissing(statusCode)) return NOT_FOUND
    if (statusCode >= httpStatus.BAD_REQUEST) return undefined
    return getUserId({ body, NOT_FOUND })
  }

  return createApiProvider({
    name: 'roblox',
    url: getAvatarUrl,
    resolve: async ({ input, request }) => {
      const { type, value } = parseInput(input)

      const userId =
        type === 'id' ? value : await lookupUserId({ request, username: value })
      if (userId === NOT_FOUND || userId === undefined) return userId

      const { body, statusCode } = await request(getThumbnailUrl(userId))
      if (httpStatus.isMissing(statusCode)) return NOT_FOUND
      if (statusCode >= httpStatus.BAD_REQUEST) return undefined

      return getAvatar({ body, NOT_FOUND })
    }
  })
}

factory.parseInput = parseInput
factory.getThumbnailUrl = getThumbnailUrl
factory.getAvatar = getAvatar
factory.getUserId = getUserId

module.exports = factory
