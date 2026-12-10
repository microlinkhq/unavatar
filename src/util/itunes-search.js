'use strict'

const memoize = require('@keyvhq/memoize')

const httpStatus = require('./http-status')

const ITUNES_SEARCH_URL = 'https://itunes.apple.com/search'

class MissingSearchError extends Error {}

const getSearchUrl = query => `${ITUNES_SEARCH_URL}?${query}`

const fetchSearchResults = async ({ request, query }) => {
  const { body, statusCode } = await request(getSearchUrl(query))
  if (httpStatus.isMissing(statusCode)) throw new MissingSearchError(query)
  if (statusCode >= httpStatus.BAD_REQUEST) return undefined
  const results = body?.results
  return Array.isArray(results) ? results : undefined
}

const withMissingAsEmpty = search => async args => {
  try {
    return await search(args)
  } catch (error) {
    if (error instanceof MissingSearchError) return []
    throw error
  }
}

const createGetSearchResults = ({ itunesSearchCache } = {}) =>
  withMissingAsEmpty(
    itunesSearchCache
      ? memoize(fetchSearchResults, itunesSearchCache, {
        key: ({ query }) => query.trim().toLowerCase(),
        pendingGroup: ({ request }) => request.tier
      })
      : fetchSearchResults
  )

module.exports = { createGetSearchResults, getSearchUrl }
