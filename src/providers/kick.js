'use strict'

const API_URL = 'https://kick.com/api/v2/channels'

const getAvatarUrl = input => `${API_URL}/${encodeURIComponent(input)}`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (!body?.user) return undefined
  const pic = body.user.profile_pic
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'kick',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
