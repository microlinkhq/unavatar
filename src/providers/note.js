'use strict'

const API_URL = 'https://note.com/api/v2/creators'
const DEFAULT_AVATAR_PATH = '/assets/default/'

const getAvatarUrl = input => `${API_URL}/${encodeURIComponent(input)}`

const getAvatar = ({ body, NOT_FOUND }) => {
  const data = body?.data
  if (!data || typeof data !== 'object') return undefined
  const url = data.profileImageUrl
  if (typeof url !== 'string' || !url) return NOT_FOUND
  if (new URL(url).pathname.startsWith(DEFAULT_AVATAR_PATH)) return NOT_FOUND
  return url
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'note',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
