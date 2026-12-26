'use strict'

const { default: uniqueRandomArray } = require('unique-random-array')
const uaHints = require('ua-hints')
const { default: got } = require('got')

const redactError = require('./redact-error')
const { isReservedAddress, literalAddresses } = require('./is-reserved-ip')
const {
  createSsrfLookup,
  createReservedAddressError
} = require('./ssrf-lookup')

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

module.exports = ({ cacheableLookup, isReservedIp }) => {
  const ssrfLookup = createSsrfLookup(cacheableLookup.lookup)

  const reservedAddressHook = async options => {
    const hostname = options.url?.hostname
    if (!hostname) return

    if (hostname === UNIX_SOCKET_HOSTNAME) {
      throw createReservedAddressError(hostname)
    }

    const literals = literalAddresses(hostname)
    if (literals) {
      if (literals.some(isReservedAddress)) {
        throw createReservedAddressError(hostname)
      }
      return
    }

    if (isProxied(options) && (await isReservedIp(hostname))) {
      throw createReservedAddressError(hostname)
    }

    options.dnsLookup = ssrfLookup
  }

  const gotOpts = {
    dnsCache: cacheableLookup,
    https: { rejectUnauthorized: false },
    hooks: {
      beforeRequest: [reservedAddressHook, userAgentHook],
      beforeRedirect: [reservedAddressHook],
      beforeRetry: [redactError],
      beforeError: [redactError]
    }
  }

  const instance = got.extend(gotOpts, {
    handlers: [redactError.redactBypassedErrors]
  })
  instance.gotOpts = gotOpts

  return instance
}
