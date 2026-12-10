'use strict'

const API_URL = 'https://api.chess.com/pub/player'

const getAvatarUrl = input =>
  `${API_URL}/${encodeURIComponent(input.toLowerCase())}`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (typeof body?.username !== 'string') return undefined
  const pic = body.avatar
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'chesscom',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
