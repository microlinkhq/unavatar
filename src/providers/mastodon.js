'use strict'

const httpStatus = require('../util/http-status')
const parseJson = require('../util/parse-json')

const isValidServer = server => {
  try {
    const url = new URL(`https://${server}`)
    return (
      Boolean(url.hostname) &&
      url.username === '' &&
      url.password === '' &&
      url.pathname === '/' &&
      url.search === '' &&
      url.hash === '' &&
      url.host.toLowerCase() === server.toLowerCase()
    )
  } catch {
    return false
  }
}

const parseInput = input => {
  if (typeof input !== 'string') return

  const cleaned = input.startsWith('@') ? input.slice(1) : input
  const parts = cleaned.split('@')
  if (parts.length !== 2) return

  const [username, server] = parts
  if (!username || !server) return
  if (!isValidServer(server)) return

  return {
    username,
    server
  }
}

const getAvatarUrl = ({ username, server }) =>
  `https://${server}/api/v1/accounts/lookup?acct=${encodeURIComponent(
    username
  )}`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (body?.id === undefined) return undefined
  const pic = body.avatar
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const createFediverseProvider =
  ({ name, getAvatarUrl, getAvatar }) =>
    ({ createApiProvider, isReservedIp, NOT_FOUND }) =>
      createApiProvider({
        name,
        url: async input => {
          const parsed = parseInput(input)
          if (!parsed) return undefined
          if (await isReservedIp(parsed.server)) return undefined
          return getAvatarUrl(parsed)
        },
        resolve: async ({ providerUrl, request }) => {
          const { statusCode, body, headers } = await request(providerUrl, {
            responseType: 'text'
          })
          if (httpStatus.isMissing(statusCode)) return NOT_FOUND
          if (statusCode >= httpStatus.BAD_REQUEST) return undefined

          const json = parseJson(body)
          if (json !== undefined) return getAvatar({ body: json, NOT_FOUND })
          return parseJson.isJsonContent(headers) ? undefined : NOT_FOUND
        }
      })

const factory = createFediverseProvider({
  name: 'mastodon',
  getAvatarUrl,
  getAvatar
})

factory.createFediverseProvider = createFediverseProvider
factory.parseInput = parseInput
factory.isValidServer = isValidServer
factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
