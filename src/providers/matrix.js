'use strict'

const { isValidServer } = require('./mastodon')
const httpStatus = require('../util/http-status')
const parseJson = require('../util/parse-json')

const DEFAULT_SERVER = 'matrix.org'
const WELL_KNOWN_PATH = '/.well-known/matrix/client'
const PROFILE_PATH = '/_matrix/client/v3/profile'
const MEDIA_DOWNLOAD_PATH = '/_matrix/media/v3/download'
const MXC_RE = /^mxc:\/\/([a-zA-Z0-9[][\w.:[\]-]*)\/([\w-]+)$/

const parseInput = input => {
  if (typeof input !== 'string') return

  const cleaned = input.startsWith('@') ? input.slice(1) : input
  const separatorIndex = cleaned.indexOf(':')
  const localpart =
    separatorIndex === -1 ? cleaned : cleaned.slice(0, separatorIndex)
  const server =
    separatorIndex === -1 ? DEFAULT_SERVER : cleaned.slice(separatorIndex + 1)

  if (!localpart || localpart.includes('@')) return

  if (!isValidServer(server)) return

  return {
    userId: `@${localpart}:${server}`,
    server,
    hostname: new URL(`https://${server}`).hostname
  }
}

const parseHomeserverUrl = baseUrl => {
  try {
    const url = new URL(baseUrl)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return
    return url.origin + url.pathname.replace(/\/+$/, '')
  } catch {}
}

const getProfileUrl = (homeserverUrl, userId) =>
  `${homeserverUrl}${PROFILE_PATH}/${encodeURIComponent(userId)}/avatar_url`

const getMediaUrl = (homeserverUrl, mxcUrl) => {
  const match = typeof mxcUrl === 'string' && MXC_RE.exec(mxcUrl)
  if (!match) return
  const [, origin, mediaId] = match
  return `${homeserverUrl}${MEDIA_DOWNLOAD_PATH}/${origin}/${mediaId}`
}

const getWellKnownUrl = server => `https://${server}${WELL_KNOWN_PATH}`

const DEFINITIVE_PROFILE_MISSES = new Set([
  httpStatus.NOT_FOUND,
  httpStatus.GONE,
  httpStatus.UNAUTHORIZED
])

const factory = ({ createApiProvider, isReservedIp, NOT_FOUND }) => {
  const discoverHomeserver = async ({ request, server, wellKnownUrl }) => {
    const fallback = { homeserverUrl: `https://${server}` }

    let response
    try {
      response = await request(wellKnownUrl, { responseType: 'text' })
    } catch (discoveryError) {
      return { ...fallback, discoveryError }
    }

    const { statusCode, body, headers } = response
    if (httpStatus.isMissing(statusCode)) return fallback
    if (statusCode >= httpStatus.BAD_REQUEST) {
      return { ...fallback, isDiscoveryUncertain: true }
    }

    const discovery = parseJson(body)
    if (discovery === undefined && parseJson.isJsonContent(headers)) {
      return { ...fallback, isDiscoveryUncertain: true }
    }

    const homeserverUrl = parseHomeserverUrl(
      discovery?.['m.homeserver']?.base_url
    )
    if (!homeserverUrl) return fallback
    if (await isReservedIp(new URL(homeserverUrl).hostname)) return {}
    return { homeserverUrl }
  }

  const getProfileAvatar = async ({ request, homeserverUrl, userId }) => {
    const { statusCode, body, headers } = await request(
      getProfileUrl(homeserverUrl, userId),
      { responseType: 'text' }
    )
    if (DEFINITIVE_PROFILE_MISSES.has(statusCode)) return NOT_FOUND
    if (statusCode >= httpStatus.BAD_REQUEST) return undefined

    const profile = parseJson(body)
    if (profile === undefined && parseJson.isJsonContent(headers)) {
      return undefined
    }
    if (typeof profile !== 'object' || profile === null) return NOT_FOUND
    return getMediaUrl(homeserverUrl, profile.avatar_url) ?? NOT_FOUND
  }

  return createApiProvider({
    name: 'matrix',
    url: async input => {
      const parsed = parseInput(input)
      if (!parsed) return undefined
      if (await isReservedIp(parsed.hostname)) return undefined
      return getWellKnownUrl(parsed.server)
    },
    resolve: async ({ input, providerUrl, request }) => {
      const { userId, server } = parseInput(input)
      const { homeserverUrl, discoveryError, isDiscoveryUncertain } =
        await discoverHomeserver({ request, server, wellKnownUrl: providerUrl })
      if (!homeserverUrl) return NOT_FOUND

      const avatar = await getProfileAvatar({ request, homeserverUrl, userId })
      if (typeof avatar === 'string') return avatar
      if (discoveryError) throw discoveryError
      if (isDiscoveryUncertain) return undefined
      return avatar
    }
  })
}

factory.parseInput = parseInput
factory.getMediaUrl = getMediaUrl

module.exports = factory
