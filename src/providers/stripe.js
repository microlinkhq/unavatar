'use strict'

const API_URL = 'https://api.stripe.com/v2/xauth_/network/business_profiles'

const normalizeHandle = input =>
  String(input || '')
    .trim()
    .replace(/^@/, '')

const getAvatarUrl = input =>
  `${API_URL}/${encodeURIComponent(normalizeHandle(input))}`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (!body?.id) return undefined
  const pic = body.branding?.icon?.original
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'stripe',
    url: input => (normalizeHandle(input) ? getAvatarUrl(input) : undefined),
    gotOpts: () => ({ headers: { 'Stripe-Version': 'unsafe-development' } }),
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
