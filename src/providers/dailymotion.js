'use strict'

const API_URL = 'https://api.dailymotion.com/user'

const PLACEHOLDER_AVATAR_PATH_PREFIX = '/d/'

const isPlaceholderAvatar = url =>
  new URL(url).pathname.startsWith(PLACEHOLDER_AVATAR_PATH_PREFIX)

const getAvatarUrl = input =>
  `${API_URL}/${encodeURIComponent(input)}?fields=avatar_720_url`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (typeof body !== 'object' || body === null) return undefined
  if (!('avatar_720_url' in body)) return undefined
  const url = body.avatar_720_url
  return typeof url === 'string' && url && !isPlaceholderAvatar(url)
    ? url
    : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'dailymotion',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
