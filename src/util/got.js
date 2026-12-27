'use strict'

const { default: uniqueRandomArray } = require('unique-random-array')
const uaHints = require('ua-hints')
const { default: got } = require('got')

const {
  ReservedAddressRangeError,
  createLookup,
  isReserved,
  literalAddresses,
  redactBypassedErrors,
  redactError
} = require('@kikobeats/got-guard')

const UNIX_SOCKET_HOSTNAME = 'unix'

const topUserAgents = require('top-user-agents')
const randomUserAgent = uniqueRandomArray(topUserAgents)

const precomputedUaHints = new Map(
  topUserAgents.map(userAgent => [userAgent, uaHints(userAgent)])
)

const precomputedUaHintEntries = new Map(
  topUserAgents.map(userAgent => [
    userAgent,
    Object.entries(precomputedUaHints.get(userAgent))
  ])
)

const getUaHintEntries = userAgent =>
  precomputedUaHintEntries.get(userAgent) || Object.entries(uaHints(userAgent))

const userAgentHook = options => {
  let userAgent = options.headers['user-agent']
  if (userAgent === 'got (https://github.com/sindresorhus/got)') {
    userAgent = randomUserAgent()
    options.headers['user-agent'] = userAgent
  }

  const uaHintEntries = getUaHintEntries(userAgent)
  for (let index = 0; index < uaHintEntries.length; index++) {
    const [key, value] = uaHintEntries[index]
    options.headers[key] = value
  }
}

const isProxied = ({ agent, url, http2 }) =>
  Boolean(agent?.[url.protocol.slice(0, -1)] || (http2 && agent?.http2))

const keepRefusedHostname = error => {
  if (error.code === ReservedAddressRangeError.CODE) {
    error.cause.hostname = error.cause.url
  }
  return error
}

module.exports = ({ cacheableLookup, isReservedIp }) => {
  const guardedLookup = createLookup(cacheableLookup.lookup)

  const reservedAddressHook = async options => {
    const hostname = options.url?.hostname
    if (!hostname) return

    if (hostname === UNIX_SOCKET_HOSTNAME) {
      throw new ReservedAddressRangeError({ url: hostname })
    }

    const literals = literalAddresses(hostname)
    if (literals) {
      if (literals.some(isReserved)) {
        throw new ReservedAddressRangeError({ url: hostname })
      }
      return
    }

    if (isProxied(options) && (await isReservedIp(hostname))) {
      throw new ReservedAddressRangeError({ url: hostname })
    }

    options.dnsLookup = guardedLookup
  }

  const gotOpts = {
    dnsCache: cacheableLookup,
    https: { rejectUnauthorized: false },
    hooks: {
      beforeRequest: [reservedAddressHook, userAgentHook],
      beforeRedirect: [reservedAddressHook],
      beforeRetry: [redactError],
      beforeError: [redactError, keepRefusedHostname]
    }
  }

  const instance = got.extend(gotOpts, {
    handlers: [redactBypassedErrors]
  })
  instance.gotOpts = gotOpts

  return instance
}
