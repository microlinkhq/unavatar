'use strict'

const { readdirSync, readFileSync } = require('fs')
const { default: test } = require('ava')
const path = require('path')

const PROVIDERS_DIR = path.resolve(__dirname, '../../../src/providers')

const ALLOWED_DIRECT_GOT = new Map([
  [
    'bimi',
    "bimi-url reads the logo URL from the domain's own DNS record and only checks it is reachable. It takes got.gotOpts to keep core's SSRF hooks, and there is no third-party API that could block the lookup."
  ]
])

const providerSources = readdirSync(PROVIDERS_DIR)
  .filter(file => file.endsWith('.js') && file !== 'index.js')
  .map(file => ({
    name: path.basename(file, '.js'),
    source: readFileSync(path.join(PROVIDERS_DIR, file), 'utf8')
  }))

const usesGotDirectly = source => /\bgot\b/.test(source)

const providersUsingGot = providerSources
  .filter(({ source }) => usesGotDirectly(source))
  .map(({ name }) => name)

test('every provider fetches through createApiProvider or createHtmlProvider, so a block can retry through the proxy', t => {
  const direct = providersUsingGot.filter(name => !ALLOWED_DIRECT_GOT.has(name))

  t.deepEqual(
    direct,
    [],
    `These providers call got directly. A 403, 429 or challenge page then turns into a silent miss that never reaches onFetch. Build them on createApiProvider({ url, getter }) or createApiProvider({ url, resolve: ({ request }) => ... }): ${direct.join(
      ', '
    )}`
  )
})

test('every allowed exception still exists and still needs got', t => {
  for (const [name, reason] of ALLOWED_DIRECT_GOT) {
    t.true(reason.length > 0, `${name} needs a reason`)
    t.true(
      providersUsingGot.includes(name),
      `${name} no longer uses got: remove it from ALLOWED_DIRECT_GOT`
    )
  }
})
