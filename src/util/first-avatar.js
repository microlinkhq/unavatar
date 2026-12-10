'use strict'

const httpStatus = require('./http-status')

const lookupAvatar = async ({ request, url, getAvatar, NOT_FOUND }) => {
  const { statusCode, body } = await request(url)
  if (statusCode === httpStatus.NOT_FOUND) return NOT_FOUND
  if (statusCode >= httpStatus.BAD_REQUEST) return undefined
  return getAvatar(body)
}

module.exports = async ({ request, urls, getAvatar, NOT_FOUND }) => {
  let miss = NOT_FOUND
  for (const url of urls) {
    const avatar = await lookupAvatar({ request, url, getAvatar, NOT_FOUND })
    if (typeof avatar === 'string') return avatar
    if (avatar !== NOT_FOUND) miss = undefined
  }
  return miss
}
