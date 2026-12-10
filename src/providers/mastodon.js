'use strict'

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

const getLookupUrl = ({ username, server }) =>
  `https://${server}/api/v1/accounts/lookup?acct=${encodeURIComponent(
    username
  )}`

const getAvatar = ({ body, NOT_FOUND }) => {
  if (body?.id === undefined) return undefined
  const pic = body.avatar
  return typeof pic === 'string' && pic ? pic : NOT_FOUND
}

const factory = ({ createApiProvider, isReservedIp, NOT_FOUND }) =>
  createApiProvider({
    name: 'mastodon',
    url: async input => {
      const parsed = parseInput(input)
      if (!parsed) return undefined
      if (await isReservedIp(parsed.server)) return undefined
      return getLookupUrl(parsed)
    },
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.parseInput = parseInput
factory.isValidServer = isValidServer
factory.getLookupUrl = getLookupUrl
factory.getAvatar = getAvatar

module.exports = factory
