'use strict'

const stringify = require('../util/stringify')

const ORIGIN = 'https://www.duolingo.com'
const API_URL = `${ORIGIN}/2017-06-30/users`
const PICTURE_SIZE = 'xxlarge'
const DEFAULT_PICTURE_PATH_RE = /^\/avatar\/default_\d+\/?$/

const getAvatarUrl = input =>
  `${API_URL}?${stringify({ username: input, fields: 'users{picture}' })}`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (!Array.isArray(body?.users)) return undefined

  const pic = body.users[0]?.picture
  if (typeof pic !== 'string' || !pic) return NOT_FOUND

  const url = new URL(pic, ORIGIN)
  if (DEFAULT_PICTURE_PATH_RE.test(url.pathname)) return NOT_FOUND

  url.pathname = `${url.pathname.replace(/\/$/, '')}/${PICTURE_SIZE}`
  return url.toString()
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'duolingo',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
