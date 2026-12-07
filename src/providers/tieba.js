'use strict'

const { default: uniqueRandomArray } = require('unique-random-array')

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

module.exports = ({ got }) =>
  async function tieba (input) {
    // Unknown users respond with an empty body, which is not valid JSON.
    const { body, statusCode } = await got(getAvatarUrl(input), {
      responseType: 'text',
      throwHttpErrors: false,
      headers: { 'user-agent': randomDesktopUserAgent() }
    })

    if (statusCode >= 400 || !body) return

    let json
    try {
      json = JSON.parse(body)
    } catch {
      return undefined
    }

    return getAvatar(json)
  }

module.exports.getAvatarUrl = getAvatarUrl
module.exports.getAvatar = getAvatar
