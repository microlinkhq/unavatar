'use strict'

const { $jsonld } = require('@metascraper/helpers')
const {
  createGetSearchResults,
  getSearchUrl
} = require('../util/itunes-search')

const APPLE_MUSIC_ID_REGEX = /^\d+$/
const APPLE_MUSIC_STOREFRONT = 'us'
const APPLE_MUSIC_ENTITY_TYPES = {
  album: { entity: 'album', idKey: 'collectionId' },
  artist: { entity: 'musicArtist', idKey: 'artistId' },
  song: { entity: 'song', idKey: 'trackId' }
}

const APPLE_MUSIC_SEARCH_TYPES = ['artist', 'song', 'album']

const isNumericId = value => {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value > 0
  }

  if (typeof value === 'string' && APPLE_MUSIC_ID_REGEX.test(value)) {
    const parsed = Number.parseInt(value, 10)
    return Number.isSafeInteger(parsed) && parsed > 0
  }

  return false
}

const parseInput = input => {
  const separatorIndex = input.indexOf(':')
  const hasExplicitType = separatorIndex !== -1
  const type = hasExplicitType ? input.slice(0, separatorIndex) : undefined
  const id = hasExplicitType ? input.slice(separatorIndex + 1) : input

  return { hasExplicitType, type, id }
}

const getEntityQuery = ({ query, entity }) =>
  `term=${encodeURIComponent(query)}&entity=${entity}&limit=1`

module.exports = ({
  createHtmlProvider,
  createApiProvider,
  itunesSearchCache,
  NOT_FOUND
}) => {
  const getSearchResults = createGetSearchResults({ itunesSearchCache })

  const createEntitySearch = ({ entity, idKey }) =>
    createApiProvider({
      name: 'apple-music',
      url: query => getSearchUrl(getEntityQuery({ query, entity })),
      resolve: async ({ input: query, request }) => {
        const results = await getSearchResults({
          request,
          query: getEntityQuery({ query, entity })
        })
        if (!results) return undefined
        if (results.length === 0) return NOT_FOUND
        const entityId = results[0]?.[idKey]
        return isNumericId(entityId) ? String(entityId) : undefined
      }
    })

  const entitySearches = Object.fromEntries(
    Object.entries(APPLE_MUSIC_ENTITY_TYPES).map(([type, entityConfig]) => [
      type,
      createEntitySearch(entityConfig)
    ])
  )

  const searchEntityId = ({ query, type, context }) =>
    entitySearches[type]?.(query, context)

  const appleMusicURI = async (input, context) => {
    const { hasExplicitType, type, id } = parseInput(input)

    if (!hasExplicitType) {
      for (const searchType of APPLE_MUSIC_SEARCH_TYPES) {
        const entityId = await searchEntityId({
          query: id,
          type: searchType,
          context
        })
        if (entityId) {
          return `${APPLE_MUSIC_STOREFRONT}/${searchType}/${entityId}`
        }
      }

      return `${APPLE_MUSIC_STOREFRONT}/search?term=${encodeURIComponent(id)}`
    }

    if (!APPLE_MUSIC_ENTITY_TYPES[type]) {
      return `${type}/${isNumericId(id) ? id : encodeURIComponent(id)}`
    }

    if (isNumericId(id)) return `${APPLE_MUSIC_STOREFRONT}/${type}/${id}`

    const entityId = await searchEntityId({ query: id, type, context })
    return `${APPLE_MUSIC_STOREFRONT}/${type}/${
      entityId || encodeURIComponent(id)
    }`
  }

  return createHtmlProvider({
    name: 'apple-music',
    url: async (input, context) =>
      `https://music.apple.com/${await appleMusicURI(input, context)}`,
    getter: $ => $jsonld('image')($)
  })
}
