'use strict'

const Keyv = require('@keyvhq/core')
const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const appleStore = require('../../../src/providers/apple-store')

const AGENT = { https: {} }
const ARTWORK_URL = 'https://is1-ssl.mzstatic.com/notion.png'

const createGot = () => {
  const calls = []
  const got = (url, opts) => {
    calls.push({ url, viaProxy: Boolean(opts.agent) })
    return new Promise(resolve =>
      setTimeout(
        () =>
          resolve(
            opts.agent
              ? {
                  statusCode: 200,
                  body: {
                    results: [{ trackName: 'Notion', artworkUrl512: ARTWORK_URL }]
                  }
                }
              : { statusCode: 429, body: {} }
          ),
        20
      )
    )
  }
  got.calls = calls
  return got
}

test('a cached search in flight on one tier is not shared with a lookup on another tier', async t => {
  const got = createGot()
  const outcomes = {}
  const onFetch = async ({ attempt, tier }) => {
    const outcome = await captureAttempt({
      attempt: () =>
        tier
          ? attempt({ tier, gotOpts: { agent: AGENT, timeout: 1000 } })
          : attempt()
    })
    outcomes[tier ?? 'origin'] = outcome
    return outcome.value
  }
  const provider = appleStore(
    createApiProviderCtx({ got, onFetch, itunesSearchCache: new Keyv() })
  )

  await Promise.all([
    provider('name:Notion', {}),
    provider('name:Notion', { tier: 'datacenter' })
  ])

  t.true(outcomes.origin.error.blocked)
  t.is(outcomes.datacenter.value, ARTWORK_URL)
  t.deepEqual(got.calls.map(({ viaProxy }) => viaProxy).sort(), [false, true])
})

test('concurrent searches on the same tier still share one request', async t => {
  const got = createGot()
  const onFetch = ({ attempt }) =>
    attempt({ tier: 'datacenter', gotOpts: { agent: AGENT, timeout: 1000 } })
  const provider = appleStore(
    createApiProviderCtx({ got, onFetch, itunesSearchCache: new Keyv() })
  )

  const results = await Promise.all([
    provider('name:Notion', {}),
    provider('name:Notion', {})
  ])

  t.deepEqual(results, [ARTWORK_URL, ARTWORK_URL])
  t.is(got.calls.length, 1)
})

test('a missing search is not found for that lookup but never cached', async t => {
  const responses = [
    { statusCode: 404, body: {} },
    {
      statusCode: 200,
      body: { results: [{ trackName: 'Notion', artworkUrl512: ARTWORK_URL }] }
    }
  ]
  const outcomes = []
  const onFetch = async ({ attempt }) => {
    const outcome = await captureAttempt({ attempt })
    outcomes.push(outcome)
    return outcome.value
  }
  const provider = appleStore(
    createApiProviderCtx({
      got: async () => responses.shift(),
      onFetch,
      itunesSearchCache: new Keyv()
    })
  )

  t.is(await provider('name:Notion', {}), undefined)
  t.is(outcomes[0].value, NOT_FOUND)
  t.is(await provider('name:Notion', {}), ARTWORK_URL)
})
