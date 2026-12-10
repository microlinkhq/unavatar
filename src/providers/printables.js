'use strict'

const httpStatus = require('../util/http-status')

const API_URL = 'https://api.printables.com/graphql/'
const MEDIA_URL = 'https://media.printables.com'

const SEARCH_QUERY = `query SearchUsers($query: String!) {
  result: searchUsers2(query: $query, limit: 10) {
    items { handle avatarFilePath }
  }
}`

const normalizeHandle = input =>
  String(input || '')
    .trim()
    .replace(/^@/, '')
    .trim()

const getAvatar = ({ body, handle, NOT_FOUND }) => {
  const items = body?.data?.result?.items
  if (!Array.isArray(items) || !handle) return

  const user = items.find(
    item => String(item?.handle || '').toLowerCase() === handle.toLowerCase()
  )
  const path = user?.avatarFilePath
  if (!path) return NOT_FOUND

  return `${MEDIA_URL}/${path.replace(/^\//, '')}`
}

const getAvatarUrl = input => (normalizeHandle(input) ? API_URL : undefined)

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'printables',
    url: getAvatarUrl,
    resolve: async ({ input, providerUrl, request }) => {
      const handle = normalizeHandle(input)
      const { body, statusCode } = await request(providerUrl, {
        method: 'POST',
        json: { query: SEARCH_QUERY, variables: { query: handle } },
        headers: { origin: 'https://www.printables.com' }
      })

      if (httpStatus.isMissing(statusCode)) return NOT_FOUND
      if (statusCode >= httpStatus.BAD_REQUEST) return undefined

      return getAvatar({ body, handle, NOT_FOUND })
    }
  })

factory.getAvatar = getAvatar
factory.normalizeHandle = normalizeHandle

module.exports = factory
