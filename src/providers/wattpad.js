'use strict'

const httpStatus = require('../util/http-status')

const API_URL = 'https://www.wattpad.com/api/v3/users'

const MAX_AVATAR_SIZE = 256

const AVATAR_SIZE_RE = /\.\d+(\.\d+\.\w+)$/

const STOCK_DEFAULT_AVATAR_RE = /\/useravatar\/[0-9a-f]\.\d+\.\w+$/

const MISSING_USER_ERROR_TYPE = 'NotFound'

const getAvatarUrl = input =>
  `${API_URL}/${encodeURIComponent(input.replace(/^@/, ''))}?fields=avatar`

const getAvatar = ({ body, NOT_FOUND }) => {
  const avatar = body?.avatar
  if (typeof avatar !== 'string') return undefined
  if (!avatar || STOCK_DEFAULT_AVATAR_RE.test(avatar)) return NOT_FOUND
  return avatar.replace(AVATAR_SIZE_RE, `.${MAX_AVATAR_SIZE}$1`)
}

const isMissingUser = ({ body, statusCode }) =>
  statusCode === httpStatus.NOT_FOUND ||
  body?.error_type === MISSING_USER_ERROR_TYPE

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'wattpad',
    url: getAvatarUrl,
    resolve: async ({ providerUrl, request }) => {
      const response = await request(providerUrl)
      if (isMissingUser(response)) return NOT_FOUND
      if (response.statusCode >= httpStatus.BAD_REQUEST) return undefined
      return getAvatar({ body: response.body, NOT_FOUND })
    }
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
