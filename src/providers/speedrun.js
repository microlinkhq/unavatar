'use strict'

const API_URL = 'https://www.speedrun.com/api/v1/users'
const FILE_EXTENSION_RE = /\.\w+$/

const getAvatarUrl = input => `${API_URL}/${encodeURIComponent(input)}`

const toStaticImageUrl = input => {
  const url = new URL(input)
  if (!FILE_EXTENSION_RE.test(url.pathname)) url.pathname += '.png'
  return url.toString()
}

const getAvatar = ({ body, NOT_FOUND }) => {
  if (!body?.data) return undefined
  const pic = body.data.assets?.image?.uri
  return typeof pic === 'string' && pic ? toStaticImageUrl(pic) : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'speedrun',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
