'use strict'

const { readdirSync, readFileSync } = require('fs')
const { default: test } = require('ava')
const acorn = require('acorn')
const path = require('path')

const ROOT = path.resolve(__dirname, '../../..')
const PROVIDERS_DIR = path.join(ROOT, 'src/providers')
const UTIL_DIR = path.join(ROOT, 'src/util')

const { dependencies } = require(path.join(ROOT, 'package.json'))

const FETCHING_MODULES = [
  'bimi-url',
  'browserless',
  'got',
  'html-get',
  'microlink.io',
  'puppeteer',
  'reachable-url'
]

const MODULES_THAT_NEVER_FETCH_FROM_A_PROVIDER = [
  '@adraffy/ens-normalize',
  '@kikobeats/got-guard',
  '@keyvhq/compress',
  '@keyvhq/core',
  '@keyvhq/memoize',
  '@keyvhq/multi',
  '@keyvhq/offline',
  '@keyvhq/redis',
  '@metascraper/helpers',
  'api-provider',
  'cache',
  'cacheable-lookup',
  'crawler-agent',
  'data-uri-regex',
  'debug-logfmt',
  'dns-resolver',
  'error',
  'first-avatar',
  'get-og-image',
  'html-provider',
  'http-status',
  'index',
  'is-absolute-url',
  'is-antibot',
  'is-email-like',
  'is-hash',
  'is-iterable',
  'itunes-search',
  'keyv',
  'lodash',
  'ms',
  'p-any',
  'p-timeout',
  'merge-hooks',
  'parse-json',
  'parse-subdomain',
  're2',
  'redact-error',
  'srcset',
  'stable-regex',
  'stringify',
  'tangerine',
  'top-crawler-agents',
  'top-user-agents',
  'ua-hints',
  'unique-random-array',
  'url-regex-safe'
]

const NETWORK_BUILTINS = [
  'child_process',
  'http',
  'http2',
  'https',
  'net',
  'tls',
  'undici'
]

const BUILTINS_THAT_NEVER_FETCH = ['crypto', 'querystring']

const FETCHING_IDENTIFIERS = [
  'got',
  'reachableUrl',
  'fetch',
  'WebSocket',
  'EventSource'
]

const QUOTE = '[\'"`]'

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const requireOf = names =>
  new RegExp(
    `require\\s*\\(\\s*${QUOTE}(?:[^'"\`]*/)?(?:${names
      .map(escapeRegExp)
      .join('|')})${QUOTE}\\s*\\)`
  )

const OWN_FETCH_CLIENTS = [
  new RegExp(`\\b(?:${FETCHING_IDENTIFIERS.join('|')})\\b(?!-guard\\b)`),
  requireOf(FETCHING_MODULES),
  new RegExp(
    `require\\s*\\(\\s*${QUOTE}(?:node:)?(?:${NETWORK_BUILTINS.join(
      '|'
    )})${QUOTE}\\s*\\)`
  )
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

const commentRanges = source => {
  const ranges = []
  Array.from(
    acorn.tokenizer(source, {
      ecmaVersion: 'latest',
      allowHashBang: true,
      onComment: (isBlock, text, start, end) => ranges.push([start, end])
    })
  )
  return ranges
}

const withoutComments = source =>
  commentRanges(source).reduceRight(
    (text, [start, end]) => `${text.slice(0, start)} ${text.slice(end)}`,
    source
  )

const fetchesOnItsOwn = source =>
  OWN_FETCH_CLIENTS.some(pattern => pattern.test(withoutComments(source)))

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
    "const client = require('got-scraping')",
    'module.exports = ({ reachableUrl }) => reachableUrl(url)',
    'module.exports = ({ got }) => async input => got(getAvatarUrl(input))',
    "const ping = require('../util/reachable-url')",
    "const createClient = require('microlink.io')",
    'const res = await fetch(url)',
    'const get = globalThis.fetch',
    "const https = require('node:https')",
    "const http = require('http')",
    "const http2 = require('node:http2')",
    "const { request } = require('undici')",
    "const getHTML = require('html-get')",
    "const getHTML = require('../util/html-get')",
    "const createBrowser = require('../util/browserless')",
    "const puppeteer = require('puppeteer')",
    "const reachableUrl = require('reachable-url')",
    "const net = require('node:net')",
    "const tls = require('tls')",
    "const { execFile } = require('node:child_process')",
    'const send = fetch.call(globalThis, url)',
    "const get = globalThis['fetch']",
    'const socket = new WebSocket(url)',
    'const events = new EventSource(url)'
  ]

  for (const snippet of snippets) {
    t.true(fetchesOnItsOwn(snippet), snippet)
  }
  t.false(
    fetchesOnItsOwn(
      "module.exports = ({ createApiProvider }) => createApiProvider({ name: 'x' })"
    )
  )
  t.false(fetchesOnItsOwn('  // so we use each login to fetch full profiles.'))
  t.false(fetchesOnItsOwn('/* got is injected by the factory */'))
  t.false(
    fetchesOnItsOwn("const url = 'https://example.com' // fetch it later")
  )
  t.true(
    fetchesOnItsOwn(
      "const opts = { headers: { accept: '*/*' } }\nconst client = require('got') /* load profile */"
    )
  )
  t.true(
    fetchesOnItsOwn(
      "const url = 'https://api.example.com'; module.exports = () => fetch(url)"
    )
  )
  t.true(
    fetchesOnItsOwn(
      'module.exports = input => /https?:\\/\\//.test(input) ? fetch(input) : undefined'
    )
  )
  t.true(
    fetchesOnItsOwn(
      'module.exports = input => { return/* avatar */fetch(input) }'
    )
  )
  t.true(fetchesOnItsOwn("const http = require/**/('http')"))
  t.true(fetchesOnItsOwn('const http = require( "node:https" )'))
  t.true(fetchesOnItsOwn('const getHTML = require(`html-get`)'))
})

const utilModules = readdirSync(UTIL_DIR)
  .filter(file => file.endsWith('.js'))
  .map(file => path.basename(file, '.js'))

test('every dependency and util module is classified, so a new fetch client cannot slip past the guard', t => {
  const classified = new Set([
    ...FETCHING_MODULES,
    ...MODULES_THAT_NEVER_FETCH_FROM_A_PROVIDER
  ])
  const unclassified = [...Object.keys(dependencies), ...utilModules].filter(
    name => !classified.has(name)
  )

  t.deepEqual(
    unclassified,
    [],
    `Add each one to FETCHING_MODULES if it can make a request, or to MODULES_THAT_NEVER_FETCH_FROM_A_PROVIDER if it cannot: ${unclassified.join(
      ', '
    )}`
  )
})

test('every classified module still exists, so the lists cannot go stale', t => {
  const existing = new Set([...Object.keys(dependencies), ...utilModules])
  const stale = [
    ...FETCHING_MODULES,
    ...MODULES_THAT_NEVER_FETCH_FROM_A_PROVIDER
  ].filter(name => !existing.has(name))

  t.deepEqual(stale, [])
})

test('the guard catches a provider that requires any fetching module, directly or through a util', t => {
  for (const name of FETCHING_MODULES) {
    t.true(fetchesOnItsOwn(`const client = require('${name}')`), name)
    t.true(fetchesOnItsOwn(`const client = require('../util/${name}')`), name)
  }
  for (const name of MODULES_THAT_NEVER_FETCH_FROM_A_PROVIDER) {
    t.false(fetchesOnItsOwn(`const helper = require('${name}')`), name)
  }
})

test('every builtin a provider requires is classified, so a raw network module cannot slip past the guard', t => {
  const { builtinModules } = require('module')
  const classified = new Set([
    ...NETWORK_BUILTINS,
    ...BUILTINS_THAT_NEVER_FETCH
  ])
  const required = new Set(
    providerSources.flatMap(({ source }) =>
      [
        ...source.matchAll(
          /require\s*\(\s*['"`](?:node:)?([^'"`/]+)[^'"`]*['"`]\s*\)/g
        )
      ].map(([, name]) => name)
    )
  )
  const unclassified = [...required].filter(
    name => builtinModules.includes(name) && !classified.has(name)
  )

  t.deepEqual(unclassified, [])
  for (const name of BUILTINS_THAT_NEVER_FETCH) {
    t.true(required.has(name), `${name} is no longer required by a provider`)
  }
})
