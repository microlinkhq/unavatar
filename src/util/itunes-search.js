'use strict'

const memoize = require('@keyvhq/memoize')

const httpStatus = require('./http-status')

const ITUNES_SEARCH_URL = 'https://itunes.apple.com/search'

const getSearchUrl = query => `${ITUNES_SEARCH_URL}?${query}`

const getSearchResults = async ({ request, query }) => {
  const { body, statusCode } = await request(getSearchUrl(query))
  if (httpStatus.isMissing(statusCode)) return []
  if (statusCode >= httpStatus.BAD_REQUEST) return undefined
  const results = body?.results
  return Array.isArray(results) ? results : undefined
}

const createGetSearchResults = ({ itunesSearchCache } = {}) => {
  if (!itunesSearchCache) return getSearchResults

  return memoize(getSearchResults, itunesSearchCache, {
    key: ({ query }) => query.trim().toLowerCase(),
    pendingGroup: ({ request }) => request.tier
  })
}

module.exports = { createGetSearchResults, getSearchUrl }
