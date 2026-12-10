'use strict'

const httpStatus = require('../util/http-status')

const { parseInput } = require('./mastodon')

const getAvatarUrl = ({ username, server }) =>
  `https://${server}/api/v3/user?username=${encodeURIComponent(username)}`

const getAvatar = ({ body, NOT_FOUND }) => {
  const person = body?.person_view?.person
  if (!person) return undefined
  const pic = person.avatar
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const parseJson = text => {
  try {
    return JSON.parse(text)
  } catch {}
}

const factory = ({ createApiProvider, isReservedIp, NOT_FOUND }) =>
  createApiProvider({
    name: 'lemmy',
    url: async input => {
      const parsed = parseInput(input)
      if (!parsed) return undefined
      if (await isReservedIp(parsed.server)) return undefined
      return getAvatarUrl(parsed)
    },
    resolve: async ({ providerUrl, request }) => {
      const { statusCode, body } = await request(providerUrl, {
        responseType: 'text'
      })
      if (statusCode === httpStatus.NOT_FOUND) return NOT_FOUND
      if (statusCode >= httpStatus.BAD_REQUEST) return undefined

      const json = parseJson(body)
      return json === undefined
        ? NOT_FOUND
        : getAvatar({ body: json, NOT_FOUND })
    }
  })

factory.parseInput = parseInput
factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
