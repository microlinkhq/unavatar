'use strict'

const { default: uniqueRandomArray } = require('unique-random-array')

const httpStatus = require('../util/http-status')
const parseJson = require('../util/parse-json')

// Mobile user agents get an HTML page instead of the user_json payload.
const randomDesktopUserAgent = uniqueRandomArray(
  require('top-user-agents/desktop')
)

const PORTRAIT_URL = 'https://himg.bdimg.com/sys/portrait/item'

const getAvatarUrl = input =>
  `https://tieba.baidu.com/i/sys/user_json?un=${encodeURIComponent(
    input
  )}&ie=utf-8`

const getAvatar = body => {
  const portrait = body?.creator?.portrait
  return portrait ? `${PORTRAIT_URL}/${portrait}` : undefined
}

const isBlocked = ({ body, statusCode }) =>
  !httpStatus.isMissing(statusCode) &&
  Boolean(body) &&
  parseJson(body) === undefined

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'tieba',
    url: getAvatarUrl,
    isBlocked,
    gotOpts: () => ({ headers: { 'user-agent': randomDesktopUserAgent() } }),
    resolve: async ({ providerUrl, request }) => {
      const { body, statusCode } = await request(providerUrl, {
        responseType: 'text'
      })

      if (httpStatus.isMissing(statusCode)) return NOT_FOUND
      if (statusCode >= httpStatus.BAD_REQUEST) return undefined
      // Unknown users respond with an empty body, which is not valid JSON.
      if (!body) return NOT_FOUND

      return getAvatar(parseJson(body))
    }
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar
factory.isBlocked = isBlocked

module.exports = factory
