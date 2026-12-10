'use strict'

const resolveFirstAvatar = require('../util/first-avatar')

const API_URL = 'https://dev.to/api'

const PLACEHOLDER_URL =
  'https://thepracticaldev.s3.amazonaws.com/i/99mvlsfu5tfj9m7ku25d.png'

const RESIZED_IMAGE_RE = /^(.+\/dynamic\/image\/)([^/]+)\/(https?%3A%2F%2F.+)$/i

const DIMENSION_RE = /\b(width|height)=\d+/g

const parseInput = input => input.trim().replace(/^@/, '').toLowerCase()

const getUserAvatarUrl = input =>
  `${API_URL}/users/by_username?url=${encodeURIComponent(input)}`

const getOrganizationAvatarUrl = input =>
  `${API_URL}/organizations/${encodeURIComponent(input)}`

const isAccount = body => typeof body?.username === 'string'

const getAvatar = ({ body, size, NOT_FOUND }) => {
  if (!isAccount(body)) return undefined

  const image = body.profile_image
  if (typeof image !== 'string' || !image) return NOT_FOUND

  const match = RESIZED_IMAGE_RE.exec(image)
  const originalUrl = match ? decodeURIComponent(match[3]) : image
  if (originalUrl === PLACEHOLDER_URL) return NOT_FOUND
  if (!match) return image

  const [, prefix, options, encodedOriginalUrl] = match
  const resizedOptions = options.replace(DIMENSION_RE, `$1=${size}`)
  return `${prefix}${resizedOptions}/${encodedOriginalUrl}`
}

const factory = ({ constants, createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'devto',
    url: input => getUserAvatarUrl(parseInput(input)),
    resolve: ({ input, providerUrl, request }) =>
      resolveFirstAvatar({
        request,
        urls: [providerUrl, getOrganizationAvatarUrl(parseInput(input))],
        getAvatar: body =>
          getAvatar({ body, size: constants.AVATAR_SIZE, NOT_FOUND }),
        NOT_FOUND
      })
  })

factory.parseInput = parseInput
factory.getUserAvatarUrl = getUserAvatarUrl
factory.getOrganizationAvatarUrl = getOrganizationAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
