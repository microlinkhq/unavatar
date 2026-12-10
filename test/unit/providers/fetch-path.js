'use strict'

const { readdirSync, readFileSync } = require('fs')
const { default: test } = require('ava')
const path = require('path')

const PROVIDERS_DIR = path.resolve(__dirname, '../../../src/providers')

const OWN_FETCH_CLIENTS = [
  /\bgot\b/,
  /\breachableUrl\b/,
  /util\/reachable-url/,
  /require\('microlink\.io'\)/,
  /\bfetch\s*\(/,
  /require\('(node:)?https?'\)/,
  /require\('undici'\)/,
  /globalThis\.fetch/,
  /require\('(node:)?http2'\)/
]

const ALLOWED_OWN_FETCH = new Map([
  [
    'bimi',
    "bimi-url reads the logo URL from the domain's own DNS record and only checks it is reachable. It takes got.gotOpts to keep core's SSRF hooks, and there is no third-party API that could block the lookup."
  ],
  [
    'duckduckgo',
    'It returns a public icon URL whatever its reachability probe answers; the probe only picks between the URL and its www variant, so a block can at worst pick the wrong variant, never lose a lookup that a proxy retry would win.'
  ],
  [
    'microlink',
    "It calls Microlink's own API, which runs its own proxy escalation and is billed through the Microlink key, not through onFetch."
  ]
])

const providerSources = readdirSync(PROVIDERS_DIR)
  .filter(file => file.endsWith('.js') && file !== 'index.js')
  .map(file => ({
    name: path.basename(file, '.js'),
    source: readFileSync(path.join(PROVIDERS_DIR, file), 'utf8')
  }))

const fetchesOnItsOwn = source =>
  OWN_FETCH_CLIENTS.some(pattern => pattern.test(source))

const providersFetchingOnTheirOwn = providerSources
  .filter(({ source }) => fetchesOnItsOwn(source))
  .map(({ name }) => name)

test('every provider fetches through createApiProvider or createHtmlProvider, so a block can retry through the proxy', t => {
  const direct = providersFetchingOnTheirOwn.filter(
    name => !ALLOWED_OWN_FETCH.has(name)
  )

  t.deepEqual(
    direct,
    [],
    `These providers fetch with their own client. A 403, 429 or challenge page then turns into a silent miss that never reaches onFetch. Build them on createApiProvider({ url, getter }) or createApiProvider({ url, resolve: ({ request }) => ... }): ${direct.join(
      ', '
    )}`
  )
})

test('every allowed exception still exists and still fetches on its own', t => {
  for (const [name, reason] of ALLOWED_OWN_FETCH) {
    t.true(reason.length > 0, `${name} needs a reason`)
    t.true(
      providersFetchingOnTheirOwn.includes(name),
      `${name} no longer fetches on its own: remove it from ALLOWED_OWN_FETCH`
    )
  }
})

test('the guard recognises every way a provider can fetch on its own', t => {
  const snippets = [
    "const got = require('got')",
    'module.exports = ({ reachableUrl }) => reachableUrl(url)',
    "const ping = require('../util/reachable-url')",
    "const createClient = require('microlink.io')",
    'const res = await fetch(url)',
    'const get = globalThis.fetch',
    "const https = require('node:https')",
    "const http = require('http')",
    "const http2 = require('node:http2')",
    "const { request } = require('undici')"
  ]

  for (const snippet of snippets) {
    t.true(fetchesOnItsOwn(snippet), snippet)
  }
  t.false(
    fetchesOnItsOwn(
      "module.exports = ({ createApiProvider }) => createApiProvider({ name: 'x' })"
    )
  )
})
