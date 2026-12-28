'use strict'

const debug = require('debug-logfmt')('api-provider')
const isAntibot = require('is-antibot')

const httpStatus = require('./http-status')
const ExtendableError = require('./error')
const parseJson = require('./parse-json')
const mergeHooks = require('./merge-hooks')
const { NOT_FOUND } = require('./html-provider')

const BLOCKED_STATUS_CODES = new Set([
  httpStatus.FORBIDDEN,
  httpStatus.TOO_MANY_REQUESTS
])

const MISS = {
  blocked: {
    code: 'blocked',
    blocked: true,
    message: 'The provider blocked the request.'
  },
  upstreamError: {
    code: 'upstream_error',
    blocked: false,
    message: 'The provider answered with an error.'
  },
  empty: {
    code: 'empty_getter_result',
    blocked: false,
    message: 'Empty value returned by the provider.'
  }
}

const createProviderError = ({ provider, statusCode, miss }) =>
  new ExtendableError({ provider, statusCode, ...miss })

const BODY_PARSE_FAILURE = 'ERR_BODY_PARSE_FAILURE'

const isProviderMiss = error =>
  error instanceof ExtendableError && typeof error.blocked === 'boolean'

const swallowProviderMiss = error => {
  if (isProviderMiss(error)) return undefined
  throw error
}

const isChallengePage = ({ statusCode, headers, body }) =>
  typeof body === 'string' &&
  parseJson(body) === undefined &&
  isAntibot({ statusCode, headers, body }).detected

const ESCALATION_CONTRACT = {
  throwHttpErrors: false,
  retry: { limit: 0 },
  resolveBodyOnly: false,
  isStream: false
}

const VERIFY_CERTIFICATE = { https: { rejectUnauthorized: true } }

const toTierGotOpts = ({ timeout, agent, hooks } = {}) => ({
  ...(agent && { agent }),
  hooks,
  ...(timeout && { timeout: { request: timeout } })
})

const mergeGotOpts = (...layers) =>
  layers.reduce(
    (merged, layer = {}) => ({
      ...merged,
      ...layer,
      headers: { ...merged.headers, ...layer.headers },
      hooks: mergeHooks(merged.hooks, layer.hooks)
    }),
    {}
  )

module.exports = ({ got, PROXY_TIMEOUT, onFetch }) => {
  const createRequest = ({
    name,
    gotOpts,
    isBlocked,
    tier,
    tierGotOpts,
    isAuthenticated,
    log,
    track
  }) => {
    async function request (requestUrl, requestOpts, { skipTierGotOpts } = {}) {
      const response = await got(
        requestUrl,
        mergeGotOpts(
          { timeout: { request: PROXY_TIMEOUT } },
          gotOpts?.(),
          { responseType: 'json', parseJson: parseJson.strict },
          requestOpts,
          ESCALATION_CONTRACT,
          !skipTierGotOpts && toTierGotOpts(tierGotOpts),
          isAuthenticated && VERIFY_CERTIFICATE
        )
      ).catch(error => {
        if (error.code === BODY_PARSE_FAILURE) {
          log.error({
            statusCode: error.response?.statusCode,
            status: 'blocked',
            reason: 'non_json_body'
          })
          throw createProviderError({
            provider: name,
            statusCode: error.response?.statusCode,
            miss: MISS.blocked
          })
        }
        log.error({
          status: 'request_failed',
          code: error.code,
          message: error.message
        })
        throw error
      })

      const { body, statusCode, headers } = response
      track(statusCode)

      if (
        BLOCKED_STATUS_CODES.has(statusCode) ||
        isChallengePage({ statusCode, headers, body }) ||
        isBlocked?.({ body, statusCode, headers })
      ) {
        log.error({ statusCode, status: 'blocked' })
        throw createProviderError({
          provider: name,
          statusCode,
          miss: MISS.blocked
        })
      }

      return { body, statusCode, headers }
    }

    request.tier = tier
    request.isAuthenticated = isAuthenticated
    return request
  }

  const resolveFromSingleResponse =
    ({ name, getter }) =>
      async ({ providerUrl, request, log }) => {
        const response = await request(providerUrl)
        const { statusCode } = response

        if (httpStatus.isMissing(statusCode)) return NOT_FOUND

        if (statusCode >= httpStatus.BAD_REQUEST) {
          log.error({ statusCode, status: 'upstream_error' })
          throw createProviderError({
            provider: name,
            statusCode,
            miss: MISS.upstreamError
          })
        }

        return getter(response)
      }

  const createApiProvider = ({
    name,
    url,
    getter,
    isBlocked,
    gotOpts,
    resolve = resolveFromSingleResponse({ name, getter })
  }) => {
    async function provider (input, context) {
      const providerUrl = await url(input, context)
      if (!providerUrl) return undefined

      const attempt = async ({
        tier = 'origin',
        gotOpts: tierGotOpts,
        isAuthenticated = false
      } = {}) => {
        const log = debug.duration({ provider: name, input, providerUrl, tier })
        let statusCode
        const request = createRequest({
          name,
          gotOpts,
          isBlocked,
          tier,
          tierGotOpts,
          isAuthenticated,
          log,
          track: code => {
            statusCode = code
          }
        })

        const result = await resolve({ input, providerUrl, request, log })

        if (result === NOT_FOUND) {
          log.error({ statusCode, status: 'not_found' })
          return NOT_FOUND
        }

        if (typeof result === 'string' && result !== '') {
          log({ statusCode, status: 'success', result })
          return result
        }

        log.error({ statusCode, status: 'empty' })
        throw createProviderError({
          provider: name,
          statusCode,
          miss: MISS.empty
        })
      }

      const result =
        typeof onFetch === 'function'
          ? await onFetch({
            ...context,
            attempt,
            provider: name,
            providerUrl,
            kind: 'api'
          })
          : await attempt().catch(swallowProviderMiss)

      return result === NOT_FOUND ? undefined : result
    }

    provider.getUrl = url
    return provider
  }

  return { createApiProvider }
}
