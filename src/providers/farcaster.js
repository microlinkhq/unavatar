'use strict'

const httpStatus = require('../util/http-status')

const API_URL = 'https://api.warpcast.com/v2/user-by-username'

const MISSING_STATUS_CODES = new Set([
  httpStatus.BAD_REQUEST,
  httpStatus.NOT_FOUND,
  httpStatus.GONE
])

const parseInput = input => input.trim().replace(/^@/, '').toLowerCase()

const getAvatarUrl = input =>
  `${API_URL}?username=${encodeURIComponent(parseInput(input))}`

const getAvatar = ({ body, NOT_FOUND }) => {
  const user = body?.result?.user
  if (!user) return undefined
  const pic = user.pfp?.url
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'farcaster',
    url: getAvatarUrl,
    resolve: async ({ providerUrl, request }) => {
      const { body, statusCode } = await request(providerUrl)
      if (MISSING_STATUS_CODES.has(statusCode)) return NOT_FOUND
      if (statusCode >= httpStatus.BAD_REQUEST) return undefined
      return getAvatar({ body, NOT_FOUND })
    }
  })

factory.parseInput = parseInput
factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
