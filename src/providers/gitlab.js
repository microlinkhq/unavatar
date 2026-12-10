'use strict'

const resolveFirstAvatar = require('../util/first-avatar')

const GITLAB_API_URL = 'https://gitlab.com/api/v4'

const getUserAvatarUrl = input =>
  `${GITLAB_API_URL}/users?username=${encodeURIComponent(input)}`

const getGroupAvatarUrl = input =>
  `${GITLAB_API_URL}/groups/${encodeURIComponent(input)}`

const getAccount = body => (Array.isArray(body) ? body[0] : body)

const getAvatar = ({ body, NOT_FOUND }) => {
  if (Array.isArray(body) && body.length === 0) return NOT_FOUND

  const account = getAccount(body)
  if (account?.id === undefined) return undefined

  const pic = account.avatar_url
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'gitlab',
    url: getUserAvatarUrl,
    resolve: ({ input, providerUrl, request }) =>
      resolveFirstAvatar({
        request,
        urls: [providerUrl, getGroupAvatarUrl(input)],
        getAvatar: body => getAvatar({ body, NOT_FOUND }),
        NOT_FOUND
      })
  })

factory.getUserAvatarUrl = getUserAvatarUrl
factory.getGroupAvatarUrl = getGroupAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
