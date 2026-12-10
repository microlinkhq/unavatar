'use strict'

const OPENSTREETMAP_API_URL = 'https://api.openstreetmap.org/api/0.6/user'

const OPENSTREETMAP_USER_ID_REGEX = /^\d+$/

const getAvatarUrl = userId => `${OPENSTREETMAP_API_URL}/${userId}.json`

const getAvatar = ({ body, NOT_FOUND }) => {
  const user = body?.user
  if (!user) return undefined
  return user.img?.href || NOT_FOUND
}

module.exports = ({ createHtmlProvider, createApiProvider, NOT_FOUND }) => {
  const fromUsername = createHtmlProvider({
    name: 'openstreetmap',
    url: username =>
      `https://www.openstreetmap.org/user/${encodeURIComponent(username)}`,
    getter: $ => $('img.user_image').attr('src')
  })

  const fromUserId = createApiProvider({
    name: 'openstreetmap',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

  return function openstreetmap (input, context) {
    return OPENSTREETMAP_USER_ID_REGEX.test(input)
      ? fromUserId(input, context)
      : fromUsername(input, context)
  }
}

module.exports.OPENSTREETMAP_USER_ID_REGEX = OPENSTREETMAP_USER_ID_REGEX
module.exports.getAvatarUrl = getAvatarUrl
module.exports.getAvatar = getAvatar
