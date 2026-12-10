'use strict'

const stringify = require('../util/stringify')

const API_URL = 'https://keybase.io/_/api/1.0/user/lookup.json'

const STATUS = { OK: 0, INPUT_ERROR: 100, NOT_FOUND: 205 }

const MISSING_STATUS_CODES = new Set([STATUS.INPUT_ERROR, STATUS.NOT_FOUND])

const getAvatarUrl = input =>
  `${API_URL}?${stringify({ username: input, fields: 'pictures' })}`

const getAvatar = ({ body, NOT_FOUND }) => {
  const statusCode = body?.status?.code
  if (MISSING_STATUS_CODES.has(statusCode)) return NOT_FOUND
  if (statusCode !== STATUS.OK || !body.them) return undefined
  return body.them.pictures?.primary?.url || NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'keybase',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
