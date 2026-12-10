'use strict'

const httpStatus = require('../util/http-status')

const WORKSPACES_URL = 'https://bitbucket.org/workspaces'
const DEFAULT_AVATAR_PATH = '/default_workspace_avatar/'

const getAvatarUrl = input =>
  `${WORKSPACES_URL}/${encodeURIComponent(input)}/avatar/`

const getAvatar = ({ location, NOT_FOUND }) => {
  if (!location) return
  const url = new URL(location, WORKSPACES_URL)
  return url.pathname.includes(DEFAULT_AVATAR_PATH) ? NOT_FOUND : url.toString()
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'bitbucket',
    url: getAvatarUrl,
    resolve: async ({ providerUrl, request }) => {
      const { headers, statusCode } = await request(providerUrl, {
        method: 'HEAD',
        responseType: 'text',
        followRedirect: false
      })

      if (statusCode === httpStatus.NOT_FOUND) return NOT_FOUND

      return getAvatar({ location: headers?.location, NOT_FOUND })
    }
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
