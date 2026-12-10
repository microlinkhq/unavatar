'use strict'

const API_URL = 'https://music.163.com/api/v1/user/detail'

const MISSING_USER_CODES = new Set([400, 404])

const getAvatarUrl = input => `${API_URL}/${encodeURIComponent(input)}`

// The API returns avatar URLs over plain HTTP; the CDN supports HTTPS.
const getAvatar = ({ body, NOT_FOUND }) => {
  if (MISSING_USER_CODES.has(body?.code)) return NOT_FOUND
  if (!body?.profile) return undefined
  const avatarUrl = body.profile.avatarUrl
  return typeof avatarUrl === 'string' && avatarUrl
    ? avatarUrl.replace(/^http:/, 'https:')
    : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'netease-music',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
