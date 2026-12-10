'use strict'

const httpStatus = require('../util/http-status')

const API_URL = 'https://codeforces.com/api/user.info'

const HANDLES_SEPARATOR = ';'

const DEFAULT_PHOTO_RE = /\/no-(title|avatar)\.jpg$/

const HANDLE_NOT_FOUND_RE = /not found/i

const USERPIC_ORIGIN = 'https://userpic.codeforces.org/'

const USERPIC_MIRROR = 'https://codeforces.com/userpic.codeforces.org/'

const toUserpicMirror = url =>
  url.startsWith(USERPIC_ORIGIN)
    ? USERPIC_MIRROR + url.slice(USERPIC_ORIGIN.length)
    : url

const getAvatarUrl = input => `${API_URL}?handles=${encodeURIComponent(input)}`

const getLookupUrl = input =>
  input.includes(HANDLES_SEPARATOR) ? undefined : getAvatarUrl(input)

const isMissingHandle = ({ body, statusCode }) =>
  statusCode === httpStatus.BAD_REQUEST &&
  HANDLE_NOT_FOUND_RE.test(body?.comment ?? '')

const getAvatar = ({ body, NOT_FOUND }) => {
  const user = body?.result?.[0]
  if (!user) return undefined
  const pic = user.titlePhoto
  if (typeof pic !== 'string' || !pic || DEFAULT_PHOTO_RE.test(pic)) {
    return NOT_FOUND
  }
  return toUserpicMirror(pic)
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'codeforces',
    url: getLookupUrl,
    resolve: async ({ providerUrl, request }) => {
      const response = await request(providerUrl)
      if (
        isMissingHandle(response) ||
        httpStatus.isMissing(response.statusCode)
      ) {
        return NOT_FOUND
      }
      if (response.statusCode >= httpStatus.BAD_REQUEST) return undefined
      return getAvatar({ body: response.body, NOT_FOUND })
    }
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
