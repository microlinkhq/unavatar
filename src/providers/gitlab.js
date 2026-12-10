'use strict'

const httpStatus = require('../util/http-status')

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

const factory = ({ createApiProvider, NOT_FOUND }) => {
  const isAvatar = result => Boolean(result) && result !== NOT_FOUND

  const fetchAvatar = async (request, url) => {
    const { statusCode, body } = await request(url)
    if (statusCode === httpStatus.NOT_FOUND) return NOT_FOUND
    if (statusCode >= httpStatus.BAD_REQUEST) return undefined
    return getAvatar({ body, NOT_FOUND })
  }

  return createApiProvider({
    name: 'gitlab',
    url: getUserAvatarUrl,
    resolve: async ({ input, providerUrl, request }) => {
      const user = await fetchAvatar(request, providerUrl)
      if (isAvatar(user)) return user

      const group = await fetchAvatar(request, getGroupAvatarUrl(input))
      return group === NOT_FOUND ? user : group
    }
  })
}

factory.getUserAvatarUrl = getUserAvatarUrl
factory.getGroupAvatarUrl = getGroupAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
