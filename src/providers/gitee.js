'use strict'

const API_URL = 'https://gitee.com/api/v5/users'

const getAvatarUrl = input => `${API_URL}/${encodeURIComponent(input)}`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (body?.avatar_url) return body.avatar_url
  return body?.login ? NOT_FOUND : undefined
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'gitee',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
