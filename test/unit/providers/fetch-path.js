'use strict'

const { readdirSync, readFileSync } = require('fs')
const { default: test } = require('ava')
const path = require('path')

const PROVIDERS_DIR = path.resolve(__dirname, '../../../src/providers')

const providerSources = readdirSync(PROVIDERS_DIR)
  .filter(file => file.endsWith('.js') && file !== 'index.js')
  .map(file => ({
    name: path.basename(file, '.js'),
    source: readFileSync(path.join(PROVIDERS_DIR, file), 'utf8')
  }))

const usesGotDirectly = source => /\bgot\b/.test(source)

test('every provider fetches through createApiProvider or createHtmlProvider, so a block can retry through the proxy', t => {
  const direct = providerSources
    .filter(({ source }) => usesGotDirectly(source))
    .map(({ name }) => name)

  t.deepEqual(
    direct,
    [],
    `These providers call got directly. A 403, 429 or challenge page then turns into a silent miss that never reaches onFetch. Build them on createApiProvider({ url, getter }) or createApiProvider({ url, resolve: ({ request }) => ... }): ${direct.join(
      ', '
    )}`
  )
})
