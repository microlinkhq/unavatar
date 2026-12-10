'use strict'

const API_URL = 'https://api.sketchfab.com/v3/users'

const DEFAULT_AVATAR_UIDS = new Set([
  '3ef1bd11d3eb4b57a0b353e8f2e5fc3e',
  '51af6a870cce449eb75b0345feebaebb',
  '78fa317e46024a5283765aa34df5e508'
])

const getAvatarUrl = input =>
  `${API_URL}/@${encodeURIComponent(input.replace(/^@/, ''))}`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (!body?.username) return undefined

  const avatar = body.avatar
  if (!avatar || DEFAULT_AVATAR_UIDS.has(avatar.uid)) return NOT_FOUND

  const largest = (avatar.images ?? []).reduce(
    (best, image) => (image.width > (best?.width ?? 0) ? image : best),
    undefined
  )

  return largest?.url || NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'sketchfab',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
