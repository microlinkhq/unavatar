'use strict'

const httpStatus = require('../util/http-status')

const API_URL = 'https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile'

const MISSING_STATUS_CODES = new Set([
  httpStatus.BAD_REQUEST,
  httpStatus.NOT_FOUND,
  httpStatus.GONE
])

const getAvatarUrl = input => `${API_URL}?actor=${encodeURIComponent(input)}`

const getAvatar = ({ body, NOT_FOUND }) => {
  const pic = body?.avatar
  if (typeof pic === 'string' && pic) return pic
  return body?.did ? NOT_FOUND : undefined
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'bluesky',
    url: getAvatarUrl,
    resolve: async ({ providerUrl, request }) => {
      const { body, statusCode } = await request(providerUrl)
      if (MISSING_STATUS_CODES.has(statusCode)) return NOT_FOUND
      if (statusCode >= httpStatus.BAD_REQUEST) return undefined
      return getAvatar({ body, NOT_FOUND })
    }
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
