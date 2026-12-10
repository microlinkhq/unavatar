'use strict'

const httpStatus = require('../util/http-status')

const MOJANG_PROFILE_API_URL =
  'https://api.minecraftservices.com/minecraft/profile/lookup'
const MC_HEADS_AVATAR_URL = 'https://mc-heads.net/avatar'

const UUID_RE =
  /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i

const MISSING_PROFILE_STATUS_CODES = new Set([
  httpStatus.BAD_REQUEST,
  httpStatus.NOT_FOUND,
  httpStatus.GONE
])

const parseInput = input =>
  UUID_RE.test(input)
    ? { type: 'uuid', value: input.replace(/-/g, '').toLowerCase() }
    : { type: 'name', value: input }

const getAvatarUrl = input => {
  const { type, value } = parseInput(input)
  const path = type === 'uuid' ? value : `name/${encodeURIComponent(value)}`
  return `${MOJANG_PROFILE_API_URL}/${path}`
}

const getAvatar = (body, size) =>
  typeof body?.id === 'string' && body.id
    ? `${MC_HEADS_AVATAR_URL}/${body.id}/${size}`
    : undefined

const factory = ({ constants, createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'minecraft',
    url: getAvatarUrl,
    resolve: async ({ providerUrl, request }) => {
      const { body, statusCode } = await request(providerUrl)
      if (MISSING_PROFILE_STATUS_CODES.has(statusCode)) return NOT_FOUND
      if (statusCode >= httpStatus.BAD_REQUEST) return undefined
      return getAvatar(body, constants.AVATAR_SIZE)
    }
  })

factory.parseInput = parseInput
factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
