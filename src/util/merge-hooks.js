'use strict'

module.exports = (merged = {}, layer = {}) =>
  Object.fromEntries(
    Object.keys({ ...merged, ...layer }).map(event => [
      event,
      [...new Set([...(merged[event] ?? []), ...(layer[event] ?? [])])]
    ])
  )
