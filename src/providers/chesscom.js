'use strict'

const API_URL = 'https://api.chess.com/pub/player'
const IDENTIFYING_USER_AGENT = 'unavatar.io (+https://unavatar.io)'

const getAvatarUrl = input =>
  `${API_URL}/${encodeURIComponent(input.toLowerCase())}`

const getAvatar = ({ body, NOT_FOUND }) => {
  const pic = body?.avatar
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'chesscom',
    url: getAvatarUrl,
    gotOpts: () => ({ headers: { 'user-agent': IDENTIFYING_USER_AGENT } }),
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
