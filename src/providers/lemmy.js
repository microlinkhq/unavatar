'use strict'

const { createFediverseProvider, parseInput } = require('./mastodon')

const getAvatarUrl = ({ username, server }) =>
  `https://${server}/api/v3/user?username=${encodeURIComponent(username)}`

const getAvatar = ({ body, NOT_FOUND }) => {
  const person = body?.person_view?.person
  if (!person) return undefined
  const pic = person.avatar
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = createFediverseProvider({
  name: 'lemmy',
  getLookupUrl: getAvatarUrl,
  getAvatar
})

factory.parseInput = parseInput
factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
