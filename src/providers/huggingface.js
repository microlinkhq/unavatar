'use strict'

const resolveFirstAvatar = require('../util/first-avatar')

const HUGGINGFACE_API_URL = 'https://huggingface.co/api'

const getUserOverviewUrl = input =>
  `${HUGGINGFACE_API_URL}/users/${encodeURIComponent(input)}/overview`

const getOrganizationOverviewUrl = input =>
  `${HUGGINGFACE_API_URL}/organizations/${encodeURIComponent(input)}/overview`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (typeof body?._id !== 'string') return undefined
  const pic = body.avatarUrl
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'huggingface',
    url: getUserOverviewUrl,
    resolve: ({ input, providerUrl, request }) =>
      resolveFirstAvatar({
        request,
        urls: [providerUrl, getOrganizationOverviewUrl(input)],
        getAvatar: body => getAvatar({ body, NOT_FOUND }),
        NOT_FOUND
      })
  })

factory.getOrganizationOverviewUrl = getOrganizationOverviewUrl
factory.getUserOverviewUrl = getUserOverviewUrl
factory.getAvatar = getAvatar

module.exports = factory
