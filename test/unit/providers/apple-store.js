'use strict'

const { default: test } = require('ava')
const Keyv = require('@keyvhq/core')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/apple-store')

const { getAppAvatar, getAppNameAvatar } = factory

const createAppleStore = ({ got, onFetch, itunesSearchCache }) =>
  factory(createApiProviderCtx({ got, onFetch, itunesSearchCache }))

const json = body => ({ statusCode: 200, body })

const request = body => async () => json(body)

const captureOutcome = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

const createSearchCache = () =>
  new Keyv({ namespace: 'itunes-search-test', store: new Map() })

const whatsappResult = {
  trackName: 'WhatsApp Messenger',
  trackCensoredName: 'WhatsApp Messenger',
  kind: 'software',
  artworkUrl512: 'https://cdn.apple.com/app-name.jpg'
}

test('apple-store provider defaults to id type', async t => {
  const provider = createAppleStore({
    got: async (url, opts) => {
      t.is(
        url,
        'https://itunes.apple.com/lookup?id=284882215&entity=software&limit=1'
      )
      t.is(opts.responseType, 'json')
      t.false(opts.throwHttpErrors)
      return json({
        results: [
          {
            kind: 'software',
            artworkUrl512: 'https://cdn.apple.com/app-512.jpg'
          }
        ]
      })
    }
  })

  t.is(await provider('284882215'), 'https://cdn.apple.com/app-512.jpg')
})

test('apple-store provider supports explicit id type with country', async t => {
  const provider = createAppleStore({
    got: async url => {
      t.is(
        url,
        'https://itunes.apple.com/lookup?id=310633997&entity=software&limit=1&country=es'
      )
      return json({
        results: [
          {
            kind: 'software',
            artworkUrl512: 'https://cdn.apple.com/app-es.jpg'
          }
        ]
      })
    }
  })

  t.is(await provider('id:310633997@es'), 'https://cdn.apple.com/app-es.jpg')
})

test('apple-store provider supports exact name search', async t => {
  const provider = createAppleStore({
    got: async (url, opts) => {
      t.is(
        url,
        'https://itunes.apple.com/search?term=whatsapp%20messenger&entity=software&limit=5'
      )
      t.is(opts.responseType, 'json')
      return json({ results: [whatsappResult] })
    }
  })

  t.is(
    await provider('name:whatsapp messenger'),
    'https://cdn.apple.com/app-name.jpg'
  )
})

test('apple-store provider memoizes name iTunes search lookups', async t => {
  let gotCalls = 0
  const provider = createAppleStore({
    got: async () => {
      gotCalls++
      return json({ results: [whatsappResult] })
    },
    itunesSearchCache: createSearchCache()
  })

  const first = await provider('name:whatsapp messenger')
  const second = await provider('name:WhatsApp Messenger')

  t.is(first, 'https://cdn.apple.com/app-name.jpg')
  t.is(second, 'https://cdn.apple.com/app-name.jpg')
  t.is(gotCalls, 1)
})

test('apple-store provider never caches a blocked iTunes search', async t => {
  let gotCalls = 0
  const itunesSearchCache = createSearchCache()
  const responses = [
    { statusCode: 403, body: {} },
    json({ results: [whatsappResult] })
  ]
  const provider = createAppleStore({
    got: async () => responses[gotCalls++],
    itunesSearchCache
  })

  t.is(await provider('name:whatsapp messenger'), undefined)
  t.is(
    await provider('name:whatsapp messenger'),
    'https://cdn.apple.com/app-name.jpg'
  )
  t.is(gotCalls, 2)
})

test('apple-store provider never caches an iTunes search upstream error', async t => {
  let gotCalls = 0
  const responses = [
    { statusCode: 500, body: { errorMessage: 'oops' } },
    json({ results: [whatsappResult] })
  ]
  const provider = createAppleStore({
    got: async () => responses[gotCalls++],
    itunesSearchCache: createSearchCache()
  })

  t.is(await provider('name:whatsapp messenger'), undefined)
  t.is(
    await provider('name:whatsapp messenger'),
    'https://cdn.apple.com/app-name.jpg'
  )
  t.is(gotCalls, 2)
})

test('apple-store provider returns undefined when only partial matches exist', async t => {
  const provider = createAppleStore({
    got: request({
      results: [
        {
          kind: 'software',
          trackName: 'Supercell Network',
          trackCensoredName: 'Supercell Network',
          artistName: 'Supercell',
          artworkUrl512: 'https://cdn.apple.com/supercell-network.jpg'
        }
      ]
    })
  })

  t.is(await provider('name:supercell'), undefined)
})

for (const [input, type] of [
  ['app-url:https://apps.apple.com/us/developer/meta-platforms-inc', 'app-url'],
  ['genre:action', 'genre'],
  ['dev:488106216', 'dev'],
  ['dev-name:supercell', 'dev-name'],
  ['bundle:com.spotify.client', 'bundle']
]) {
  test(`apple-store provider throws for unsupported ${type} type`, async t => {
    let gotCalls = 0
    const provider = createAppleStore({
      got: async () => {
        gotCalls++
        return json({ results: [] })
      }
    })

    const error = await t.throwsAsync(async () => provider(input))
    t.is(error.message, `Unsupported Apple Store type: ${type}`)
    t.is(gotCalls, 0)
  })
}

test('getAppAvatar falls back to artworkUrl100 when artworkUrl512 is missing', async t => {
  const avatarUrl = await getAppAvatar({
    request: request({
      results: [
        { kind: 'software', artworkUrl100: 'https://cdn.apple.com/app-100.jpg' }
      ]
    }),
    id: '389801252',
    NOT_FOUND
  })

  t.is(avatarUrl, 'https://cdn.apple.com/app-100.jpg')
})

test('getAppAvatar treats an unexpected body as empty', async t => {
  t.is(
    await getAppAvatar({ request: request({}), id: '1', NOT_FOUND }),
    undefined
  )
})

test('getAppNameAvatar returns NOT_FOUND when search is empty', async t => {
  const avatarUrl = await getAppNameAvatar({
    request: request({ results: [] }),
    name: 'missing-app',
    NOT_FOUND
  })

  t.is(avatarUrl, NOT_FOUND)
})

test('apple-store provider returns undefined when lookup has no software results', async t => {
  const provider = createAppleStore({
    got: request({ results: [{ wrapperType: 'artist', artistId: 1 }] })
  })

  t.is(await provider('id:999'), undefined)
})

for (const [title, input, body] of [
  ['an unknown app id', 'id:999', { resultCount: 0, results: [] }],
  ['an app name without exact match', 'name:supercell', { results: [] }]
]) {
  test(`apple-store reports ${title} as not found, so it is not retried through a proxy`, async t => {
    const state = captureOutcome()
    const provider = createAppleStore({
      got: request(body),
      onFetch: state.onFetch
    })

    t.is(await provider(input), undefined)
    t.is(state.outcome.value, NOT_FOUND)
  })
}

for (const input of ['id:284882215', 'name:whatsapp messenger']) {
  test(`apple-store reports a 403 on ${input} as blocked`, async t => {
    const state = captureOutcome()
    const provider = createAppleStore({
      got: async () => ({ statusCode: 403, body: {} }),
      onFetch: state.onFetch,
      itunesSearchCache: createSearchCache()
    })

    t.is(await provider(input), undefined)
    t.true(state.outcome.error.blocked)
  })
}

test('apple-store reports a challenge page on an id lookup as blocked', async t => {
  const state = captureOutcome()
  const parseFailure = Object.assign(new Error('Unexpected token <'), {
    code: 'ERR_BODY_PARSE_FAILURE',
    response: { statusCode: 200 }
  })
  const provider = createAppleStore({
    got: async () => {
      throw parseFailure
    },
    onFetch: state.onFetch
  })

  t.is(await provider('id:284882215@es'), undefined)
  t.true(state.outcome.error.blocked)
})

test('apple-store escalates an app lookup that answers 5xx instead of reporting not found', async t => {
  const state = captureOutcome()
  const provider = createAppleStore({
    got: async () => ({ statusCode: 503, body: {} }),
    onFetch: state.onFetch
  })

  t.is(await provider('id:310633997'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('apple-store escalates a name search without a results list instead of reporting not found', async t => {
  const state = captureOutcome()
  const provider = createAppleStore({
    got: request({}),
    onFetch: state.onFetch,
    itunesSearchCache: createSearchCache()
  })

  t.is(await provider('name:WhatsApp'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

for (const statusCode of [404, 410]) {
  test(`apple-store reports a ${statusCode} app lookup as not found`, async t => {
    const state = captureOutcome()
    const provider = createAppleStore({
      got: async () => ({ statusCode, body: {} }),
      onFetch: state.onFetch
    })

    t.is(await provider('id:310633997'), undefined)
    t.is(state.outcome.value, NOT_FOUND)
  })

  test(`apple-store reports a ${statusCode} name search as not found`, async t => {
    const state = captureOutcome()
    const provider = createAppleStore({
      got: async () => ({ statusCode, body: {} }),
      onFetch: state.onFetch,
      itunesSearchCache: createSearchCache()
    })

    t.is(await provider('name:WhatsApp'), undefined)
    t.is(state.outcome.value, NOT_FOUND)
  })
}
