'use strict'

const API_URL = 'https://api.mixcloud.com'

const SQUARE_SIZE_RE = /\/unsafe\/(\d+)x\1\//

const DEFAULT_PICTURE_RE = /\/unsafe\/\d+x\d+\/defaults\//

const parseInput = input => input.replace(/^@/, '')

const getAvatarUrl = input => `${API_URL}/${encodeURIComponent(input)}/`

const getSquareSize = url => Number(SQUARE_SIZE_RE.exec(url)?.[1] ?? 0)

const getAvatar = ({ body, NOT_FOUND }) => {
  if (!body?.username) return undefined

  const pictures = Object.values(body.pictures ?? {}).filter(
    url => typeof url === 'string' && getSquareSize(url) > 0
  )
  if (pictures.length === 0) return NOT_FOUND

  const largest = pictures.reduce((best, url) =>
    getSquareSize(url) > getSquareSize(best) ? url : best
  )

  return DEFAULT_PICTURE_RE.test(largest) ? NOT_FOUND : largest
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'mixcloud',
    url: input => getAvatarUrl(parseInput(input)),
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.parseInput = parseInput
factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
