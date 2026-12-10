'use strict'

const API_URL = 'https://hub.docker.com/v2/users'

const getAvatarUrl = input => `${API_URL}/${encodeURIComponent(input)}/`

const getMaxResGravatarUrl = ({ constants, input }) => {
  const url = new URL(input)

  // `d=404` makes missing avatars fail instead of falling back to placeholders.
  url.searchParams.set('s', String(constants.AVATAR_SIZE))
  url.searchParams.set('d', '404')

  return url.toString()
}

const getAvatar = ({ body, constants, NOT_FOUND }) => {
  if (body?.gravatar_url) {
    return getMaxResGravatarUrl({ constants, input: body.gravatar_url })
  }
  return body?.id ? NOT_FOUND : undefined
}

const factory = ({ createApiProvider, constants, NOT_FOUND }) =>
  createApiProvider({
    name: 'dockerhub',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, constants, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getMaxResGravatarUrl = getMaxResGravatarUrl
factory.getAvatar = getAvatar

module.exports = factory
