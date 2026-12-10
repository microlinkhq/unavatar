'use strict'

const { parseInput } = require('./mastodon')

const getAvatarUrl = ({ username, server }) =>
  `https://${server}/api/v3/user?username=${encodeURIComponent(username)}`

const getAvatar = ({ body, NOT_FOUND }) => {
  const person = body?.person_view?.person
  if (!person) return undefined
  const pic = person.avatar
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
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
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.parseInput = parseInput
factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
