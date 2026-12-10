'use strict'

const httpStatus = require('../util/http-status')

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

const factory = ({ createApiProvider, NOT_FOUND }) => {
  const isAvatar = result => Boolean(result) && result !== NOT_FOUND

  const fetchAvatar = async (request, url) => {
    const { statusCode, body } = await request(url)
    if (statusCode === httpStatus.NOT_FOUND) return NOT_FOUND
    if (statusCode >= httpStatus.BAD_REQUEST) return undefined
    return getAvatar({ body, NOT_FOUND })
  }

  return createApiProvider({
    name: 'huggingface',
    url: getUserOverviewUrl,
    resolve: async ({ input, providerUrl, request }) => {
      const user = await fetchAvatar(request, providerUrl)
      if (isAvatar(user)) return user

      const organization = await fetchAvatar(
        request,
        getOrganizationOverviewUrl(input)
      )
      return organization === NOT_FOUND ? user : organization
    }
  })
}

factory.getOrganizationOverviewUrl = getOrganizationOverviewUrl
factory.getUserOverviewUrl = getUserOverviewUrl
factory.getAvatar = getAvatar

module.exports = factory
