'use strict'

const {
  createGetSearchResults,
  getSearchUrl
} = require('../util/itunes-search')
const httpStatus = require('../util/http-status')

const ITUNES_LOOKUP_URL = 'https://itunes.apple.com/lookup'
const COUNTRY_CODE_REGEX = /^[a-z]{2}$/i

const getArtworkUrl = result =>
  result?.artworkUrl512 || result?.artworkUrl100 || result?.artworkUrl60

const normalizeName = value =>
  typeof value === 'string'
    ? value
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
    : ''

const isAppNameMatch = ({ result, name }) => {
  const query = normalizeName(name)
  if (!query) return false

  const trackName = normalizeName(result?.trackName)
  const trackCensoredName = normalizeName(result?.trackCensoredName)

  return trackName === query || trackCensoredName === query
}

const withCountry = ({ query, country }) =>
  country ? `${query}&country=${encodeURIComponent(country)}` : query

const parseInput = input => {
  const separatorIndex = input.indexOf(':')
  if (separatorIndex === -1) return { type: 'id', value: input }

  return {
    type: input.slice(0, separatorIndex),
    value: input.slice(separatorIndex + 1)
  }
}

const parseCountry = value => {
  const separatorIndex = value.lastIndexOf('@')
  if (separatorIndex === -1) return { value, country: undefined }

  const country = value.slice(separatorIndex + 1)
  if (!COUNTRY_CODE_REGEX.test(country)) return { value, country: undefined }

  const nextValue = value.slice(0, separatorIndex)
  if (!nextValue) return { value, country: undefined }

  return {
    value: nextValue,
    country: country.toLowerCase()
  }
}

const getAppLookupUrl = ({ id, country }) =>
  `${ITUNES_LOOKUP_URL}?${withCountry({
    query: `id=${encodeURIComponent(id)}&entity=software&limit=1`,
    country
  })}`

const getAppNameQuery = ({ name, country }) =>
  withCountry({
    query: `term=${encodeURIComponent(name)}&entity=software&limit=5`,
    country
  })

const getArtworkOrNotFound = ({ result, NOT_FOUND }) =>
  getArtworkUrl(result) || NOT_FOUND

const getAppAvatar = async ({ request, id, country, NOT_FOUND }) => {
  const { body, statusCode } = await request(getAppLookupUrl({ id, country }))
  if (httpStatus.isMissing(statusCode)) return NOT_FOUND
  if (statusCode >= httpStatus.BAD_REQUEST) return undefined
  const results = body?.results
  if (!Array.isArray(results)) return undefined
  return getArtworkOrNotFound({ result: results[0], NOT_FOUND })
}

const getAppNameAvatar = async ({
  request,
  name,
  country,
  searchResults = createGetSearchResults(),
  NOT_FOUND
}) => {
  const results = await searchResults({
    request,
    query: getAppNameQuery({ name, country })
  })
  if (!results) return undefined
  const result = results.find(item => isAppNameMatch({ result: item, name }))
  return getArtworkOrNotFound({ result, NOT_FOUND })
}

const parseRequest = input => {
  const { type, value: rawValue } = parseInput(input)
  const { value, country } = parseCountry(rawValue)

  switch (type) {
    case 'id':
      return {
        type,
        id: value,
        country,
        url: getAppLookupUrl({ id: value, country })
      }
    case 'name':
      return {
        type,
        name: value,
        country,
        url: getSearchUrl(getAppNameQuery({ name: value, country }))
      }
    default:
      throw new Error(`Unsupported Apple Store type: ${type}`)
  }
}

const factory = ({ createApiProvider, itunesSearchCache, NOT_FOUND }) => {
  const searchResults = createGetSearchResults({ itunesSearchCache })

  return createApiProvider({
    name: 'apple-store',
    url: input => parseRequest(input).url,
    resolve: ({ input, request }) => {
      const { type, id, name, country } = parseRequest(input)
      return type === 'id'
        ? getAppAvatar({ request, id, country, NOT_FOUND })
        : getAppNameAvatar({ request, name, country, searchResults, NOT_FOUND })
    }
  })
}

factory.getAppAvatar = getAppAvatar
factory.getAppNameAvatar = getAppNameAvatar

module.exports = factory
