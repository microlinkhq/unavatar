'use strict'

const { setTimeout: delay } = require('timers/promises')
const { default: test } = require('ava')
const Keyv = require('@keyvhq/core')

const { AVATAR_SIZE } = require('../../../src/constant')
const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/github')

const ok = body => ({ statusCode: 200, body })

const createGithub = (routeGot, onFetch, cacheOptions) =>
  factory(
    createApiProviderCtx({
      constants: { AVATAR_SIZE },
      githubSearchCache: new Keyv({
        namespace: 'github-search-test',
        store: new Map(),
        ...cacheOptions
      }),
      got: async (url, opts) => {
        const response = await routeGot(url, opts)
        return 'statusCode' in response ? response : ok(response.body)
      },
      onFetch
    })
  )

const captureOutcome = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

const KIKO_PROFILE = {
  login: 'Kikobeats',
  type: 'User',
  email: 'josefrancisco.verdu@gmail.com',
  avatar_url: 'https://avatars.githubusercontent.com/u/2096101?v=4'
}

test('github builds the avatar URL for a username without any request', async t => {
  const github = createGithub(async url => {
    throw new Error(`Unexpected URL: ${url}`)
  })

  t.is(
    await github('kikobeats'),
    `https://github.com/kikobeats.png?size=${AVATAR_SIZE}`
  )
})

test('github resolves exact public profile email match', async t => {
  const github = createGithub(async (url, opts) => {
    t.is(opts.responseType, 'json')

    if (url.includes('/search/users?')) {
      return {
        body: {
          items: [{ login: 'Kikobeats' }]
        }
      }
    }

    if (url.endsWith('/users/Kikobeats')) {
      return {
        body: {
          login: 'Kikobeats',
          type: 'User',
          email: 'josefrancisco.verdu@gmail.com',
          avatar_url: 'https://avatars.githubusercontent.com/u/2096101?v=4'
        }
      }
    }

    throw new Error(`Unexpected URL: ${url}`)
  })

  const result = await github('josefrancisco.verdu@gmail.com')

  t.is(result, 'https://avatars.githubusercontent.com/u/2096101?v=4')
})

test('github falls back to commit search for email input', async t => {
  const github = createGithub(async (url, opts) => {
    t.is(opts.responseType, 'json')

    if (url.includes('/search/users?')) {
      return { body: { items: [] } }
    }

    if (url.includes('/search/commits?')) {
      t.is(opts.headers.accept, 'application/vnd.github+json')

      return {
        body: {
          items: [
            {
              author: {
                login: 'Kikobeats',
                type: 'User',
                avatar_url:
                  'https://avatars.githubusercontent.com/u/2096101?v=4'
              }
            },
            {
              author: {
                login: 'Kikobeats',
                type: 'User',
                avatar_url:
                  'https://avatars.githubusercontent.com/u/2096101?v=4'
              }
            },
            {
              author: {
                login: 'someone-else',
                type: 'User',
                avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4'
              }
            }
          ]
        }
      }
    }

    throw new Error(`Unexpected URL: ${url}`)
  })

  const result = await github('josefrancisco.verdu@gmail.com')

  t.is(result, 'https://avatars.githubusercontent.com/u/2096101?v=4')
})

test('github returns undefined when email cannot be resolved', async t => {
  const github = createGithub(async (url, opts) => {
    t.is(opts.responseType, 'json')

    if (url.includes('/search/users?')) {
      return { body: { items: [] } }
    }

    if (url.includes('/search/commits?')) {
      return { body: { items: [] } }
    }

    throw new Error(`Unexpected URL: ${url}`)
  })

  const result = await github('josefrancisco.verdu@gmail.com')

  t.is(result, undefined)
})

test('github memoizes user profile lookups by login', async t => {
  let searchUsersCalls = 0
  let getUserCalls = 0

  const github = createGithub(async url => {
    if (url.includes('/search/users?')) {
      searchUsersCalls++
      return { body: { items: [{ login: 'Kikobeats' }] } }
    }

    if (url.endsWith('/users/Kikobeats')) {
      getUserCalls++
      return {
        body: {
          login: 'Kikobeats',
          type: 'User',
          email: 'josefrancisco.verdu@gmail.com',
          avatar_url: 'https://avatars.githubusercontent.com/u/2096101?v=4'
        }
      }
    }

    throw new Error(`Unexpected URL: ${url}`)
  })

  const first = await github('josefrancisco.verdu@gmail.com')
  const second = await github('josefrancisco.verdu@gmail.com')

  t.is(first, 'https://avatars.githubusercontent.com/u/2096101?v=4')
  t.is(second, 'https://avatars.githubusercontent.com/u/2096101?v=4')
  t.is(searchUsersCalls, 2)
  t.is(getUserCalls, 1)
})

test('github commit fallback ignores organizations and keeps user avatar', async t => {
  const github = createGithub(async (url, opts) => {
    t.is(opts.responseType, 'json')

    if (url.includes('/search/users?')) {
      return { body: { items: [] } }
    }

    if (url.includes('/search/commits?')) {
      return {
        body: {
          items: [
            {
              author: {
                login: 'sindresorhus',
                type: 'Organization',
                avatar_url:
                  'https://avatars.githubusercontent.com/u/13122722?v=4'
              },
              committer: {
                login: 'sindresorhus',
                type: 'User',
                avatar_url:
                  'https://avatars.githubusercontent.com/u/170270?s=400&v=4'
              }
            }
          ]
        }
      }
    }

    throw new Error(`Unexpected URL: ${url}`)
  })

  const result = await github('sindresorhus@gmail.com')

  t.is(result, 'https://avatars.githubusercontent.com/u/170270?s=400&v=4')
})

test('github exact email match ignores organizations and falls back to user commit', async t => {
  const github = createGithub(async (url, opts) => {
    t.is(opts.responseType, 'json')

    if (url.includes('/search/users?')) {
      return {
        body: {
          items: [{ login: 'sindresorhus' }]
        }
      }
    }

    if (url.endsWith('/users/sindresorhus')) {
      return {
        body: {
          login: 'sindresorhus',
          type: 'Organization',
          email: 'sindresorhus@gmail.com',
          avatar_url: 'https://avatars.githubusercontent.com/u/13122722?v=4'
        }
      }
    }

    if (url.includes('/search/commits?')) {
      return {
        body: {
          items: [
            {
              author: {
                login: 'sindresorhus',
                type: 'Organization',
                avatar_url:
                  'https://avatars.githubusercontent.com/u/13122722?v=4'
              },
              committer: {
                login: 'sindresorhus',
                type: 'User',
                avatar_url:
                  'https://avatars.githubusercontent.com/u/170270?s=400&v=4'
              }
            }
          ]
        }
      }
    }

    throw new Error(`Unexpected URL: ${url}`)
  })

  const result = await github('sindresorhus@gmail.com')

  t.is(result, 'https://avatars.githubusercontent.com/u/170270?s=400&v=4')
})

test('github resolves organization email when user resolution fails', async t => {
  const github = createGithub(async (url, opts) => {
    t.is(opts.responseType, 'json')

    if (url.includes('/search/users?')) {
      return {
        body: {
          items: [{ login: 'microlinkhq' }]
        }
      }
    }

    if (url.endsWith('/users/microlinkhq')) {
      return {
        body: {
          login: 'microlinkhq',
          type: 'Organization',
          email: 'hello@microlink.io',
          avatar_url: 'https://avatars.githubusercontent.com/u/13122722?v=4'
        }
      }
    }

    if (url.includes('/search/commits?')) {
      return { body: { items: [] } }
    }

    throw new Error(`Unexpected URL: ${url}`)
  })

  const result = await github('hello@microlink.io')

  t.is(result, 'https://avatars.githubusercontent.com/u/13122722?v=4')
})

test('github requests the user search first with the normalized email', async t => {
  const urls = []
  const github = createGithub(async url => {
    urls.push(url)
    if (url.includes('/search/users?')) {
      return { body: { items: [{ login: 'Kikobeats' }] } }
    }
    if (url.endsWith('/users/Kikobeats')) return { body: KIKO_PROFILE }
    throw new Error(`Unexpected URL: ${url}`)
  })

  t.is(await github('JoseFrancisco.Verdu@gmail.com'), KIKO_PROFILE.avatar_url)
  t.deepEqual(urls, [
    'https://api.github.com/search/users?q=josefrancisco.verdu%40gmail.com&per_page=10',
    'https://api.github.com/users/Kikobeats'
  ])
})

test('github reports an email with no user, commit or organization match as not found, so it is not retried through a proxy', async t => {
  const state = captureOutcome()
  const github = createGithub(async url => {
    if (url.includes('/search/')) return { body: { items: [] } }
    throw new Error(`Unexpected URL: ${url}`)
  }, state.onFetch)

  t.is(await github('nobody@example.com'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('github leaves a failed search open to a proxy retry instead of calling it not found', async t => {
  const state = captureOutcome()
  const github = createGithub(async url => {
    if (url.includes('/search/users?')) {
      return { statusCode: 422, body: { message: 'Validation Failed' } }
    }
    if (url.includes('/search/commits?')) return { body: { items: [] } }
    throw new Error(`Unexpected URL: ${url}`)
  }, state.onFetch)

  t.is(await github('nobody@example.com'), undefined)
  t.false(state.outcome.error.blocked)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

for (const [label, blockedUrl] of [
  ['user search', '/search/users?'],
  ['profile lookup', '/users/Kikobeats'],
  ['commit search', '/search/commits?']
]) {
  test(`github reports a rate limit on the ${label} as blocked`, async t => {
    const state = captureOutcome()
    const github = createGithub(async url => {
      if (url.includes(blockedUrl)) {
        return { statusCode: 403, body: { message: 'API rate limit exceeded' } }
      }
      if (url.includes('/search/users?')) {
        return { body: { items: [{ login: 'Kikobeats' }] } }
      }
      if (url.endsWith('/users/Kikobeats')) {
        return { body: { ...KIKO_PROFILE, email: 'other@example.com' } }
      }
      if (url.includes('/search/commits?')) return { body: { items: [] } }
      throw new Error(`Unexpected URL: ${url}`)
    }, state.onFetch)

    t.is(await github('josefrancisco.verdu@gmail.com'), undefined)
    t.true(state.outcome.error.blocked)
  })
}

test('github never caches a blocked profile lookup', async t => {
  let getUserCalls = 0
  const github = createGithub(async url => {
    if (url.includes('/search/users?')) {
      return { body: { items: [{ login: 'Kikobeats' }] } }
    }
    if (url.endsWith('/users/Kikobeats')) {
      getUserCalls++
      return getUserCalls === 1
        ? { statusCode: 429, body: { message: 'slow down' } }
        : { body: KIKO_PROFILE }
    }
    throw new Error(`Unexpected URL: ${url}`)
  })

  t.is(await github('josefrancisco.verdu@gmail.com'), undefined)
  t.is(await github('josefrancisco.verdu@gmail.com'), KIKO_PROFILE.avatar_url)
  t.is(getUserCalls, 2)
})

test('github never caches a failed profile lookup', async t => {
  let getUserCalls = 0
  const github = createGithub(async url => {
    if (url.includes('/search/users?')) {
      return { body: { items: [{ login: 'Kikobeats' }] } }
    }
    if (url.includes('/search/commits?')) return { body: { items: [] } }
    if (url.endsWith('/users/Kikobeats')) {
      getUserCalls++
      return getUserCalls === 1
        ? { statusCode: 502, body: { message: 'bad gateway' } }
        : { body: KIKO_PROFILE }
    }
    throw new Error(`Unexpected URL: ${url}`)
  })

  t.is(await github('josefrancisco.verdu@gmail.com'), undefined)
  t.is(await github('josefrancisco.verdu@gmail.com'), KIKO_PROFILE.avatar_url)
  t.is(getUserCalls, 2)
})

test('github resolves through the proxy tier after the origin is rate limited', async t => {
  const tiers = []
  const github = createGithub(
    async (url, opts) => {
      const tier = opts.agent ? 'proxy' : 'origin'
      tiers.push(tier)
      if (tier === 'origin') {
        return { statusCode: 403, body: { message: 'API rate limit exceeded' } }
      }
      if (url.includes('/search/users?')) {
        return { body: { items: [{ login: 'Kikobeats' }] } }
      }
      return { body: KIKO_PROFILE }
    },
    async ({ attempt }) => {
      const origin = await captureAttempt({ attempt })
      if (!origin.error?.blocked) return origin.value
      return attempt({ tier: 'datacenter', gotOpts: { agent: {} } })
    }
  )

  t.is(await github('josefrancisco.verdu@gmail.com'), KIKO_PROFILE.avatar_url)
  t.deepEqual(tiers, ['origin', 'proxy', 'proxy'])
})

const KIKO_EMAIL = 'josefrancisco.verdu@gmail.com'

test('github leaves an email open to a proxy retry when a candidate profile fails, instead of calling it not found', async t => {
  const state = captureOutcome()
  const github = createGithub(async url => {
    if (url.includes('/search/users?')) {
      return { body: { items: [{ login: 'Kikobeats' }] } }
    }
    if (url.includes('/users/')) {
      return { statusCode: 502, body: { message: 'Server Error' } }
    }
    if (url.includes('/search/commits?')) return { body: { items: [] } }
    throw new Error(`Unexpected URL: ${url}`)
  }, state.onFetch)

  t.is(await github(KIKO_EMAIL), undefined)
  t.not(state.outcome.value, NOT_FOUND)
})

test('github never lets a proxy retry join a profile lookup in flight on another tier', async t => {
  const agent = { https: {} }
  const profileCalls = []
  const outcomes = {}
  const github = createGithub(
    async (url, opts) => {
      if (url.includes('/search/users?')) {
        return { body: { items: [{ login: 'Kikobeats' }] } }
      }
      if (url.includes('/search/commits?')) return { body: { items: [] } }
      if (url.includes('/users/')) {
        profileCalls.push(Boolean(opts.agent))
        await new Promise(resolve => setTimeout(resolve, 20))
        return opts.agent
          ? { statusCode: 200, body: KIKO_PROFILE }
          : { statusCode: 429, body: { message: 'rate limited' } }
      }
      throw new Error(`Unexpected URL: ${url}`)
    },
    async ({ attempt, tier }) => {
      const outcome = await captureAttempt({
        attempt: () =>
          tier
            ? attempt({ tier, gotOpts: { agent, timeout: 1000 } })
            : attempt()
      })
      outcomes[tier ?? 'origin'] = outcome
      return outcome.value
    }
  )

  await Promise.all([
    github(KIKO_EMAIL, {}),
    github(KIKO_EMAIL, { tier: 'datacenter' })
  ])

  t.true(outcomes.origin.error.blocked)
  t.is(outcomes.datacenter.value, KIKO_PROFILE.avatar_url)
  t.deepEqual(profileCalls.sort(), [false, true])
})

test('github escalates a search that answers without an items list instead of reporting not found', async t => {
  const state = captureOutcome()
  const github = createGithub(
    async () => ({ statusCode: 200, body: {} }),
    state.onFetch
  )

  t.is(await github('josefrancisco.verdu@gmail.com'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('github reports a candidate whose profile is gone as conclusive, so a miss is not retried', async t => {
  const state = captureOutcome()
  const github = createGithub(async url => {
    if (url.includes('/search/users')) {
      return { statusCode: 200, body: { items: [{ login: 'stale' }] } }
    }
    if (url.includes('/users/stale')) return { statusCode: 404, body: {} }
    return { statusCode: 200, body: { items: [] } }
  }, state.onFetch)

  t.is(await github('josefrancisco.verdu@gmail.com'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('github leaves an incomplete search open to a proxy retry instead of calling it not found', async t => {
  const state = captureOutcome()
  const github = createGithub(
    async () => ({
      statusCode: 200,
      body: { incomplete_results: true, items: [] }
    }),
    state.onFetch
  )

  t.is(await github('josefrancisco.verdu@gmail.com'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('github still resolves a match from an incomplete search', async t => {
  const github = createGithub(async url => {
    if (url.includes('/search/users')) {
      return {
        statusCode: 200,
        body: { incomplete_results: true, items: [{ login: 'Kikobeats' }] }
      }
    }
    if (url.includes('/users/Kikobeats')) {
      return { statusCode: 200, body: KIKO_PROFILE }
    }
    return { statusCode: 200, body: { items: [] } }
  })

  t.is(await github('josefrancisco.verdu@gmail.com'), KIKO_PROFILE.avatar_url)
})

test('github reports a 404 search as conclusive', async t => {
  const state = captureOutcome()
  const github = createGithub(
    async () => ({ statusCode: 404, body: {} }),
    state.onFetch
  )

  t.is(await github('josefrancisco.verdu@gmail.com'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

const MICROLINK_PROFILE = {
  login: 'microlinkhq',
  type: 'Organization',
  email: 'hello@microlink.io',
  avatar_url: 'https://avatars.githubusercontent.com/u/29799436?v=4'
}

const EMAIL_AVATAR_PATH = '/u/e'
const NO_ACCOUNT_ETAG =
  '"6fc333308ecddc5d9d3c67b9df7f74161551c2cfa5f7229eb1286693ed377401"'

const emailAvatar = (etag, statusCode = 200) => ({
  statusCode,
  headers: { etag },
  body: ''
})

const createAuthenticatedGithub = (answers, cacheOptions, attemptOptions) => {
  const state = { requests: [], accountChecks: [] }
  state.github = createGithub(
    async (url, opts) => {
      const { origin, pathname, searchParams } = new URL(url)
      if (pathname === EMAIL_AVATAR_PATH) {
        state.accountChecks.push([
          opts.method,
          `${origin}${pathname}`,
          searchParams.get('email')
        ])
        state.accountCheckOpts = opts
        const answer = answers[pathname] ?? emailAvatar('"a-picture"')
        return typeof answer === 'function' ? answer(opts) : answer
      }
      state.requests.push(pathname)
      if (pathname === '/graphql') state.graphql = opts
      const answer = answers[pathname]
      if (!answer) throw new Error(`Unexpected URL: ${url}`)
      return typeof answer === 'function' ? answer(opts) : answer
    },
    async ({ attempt }) => {
      state.outcome = await captureAttempt({
        attempt: () => attempt({ isAuthenticated: true, ...attemptOptions })
      })
      return state.outcome.value
    },
    cacheOptions
  )
  return state
}

const graphql = (nodes, rest) => ({
  body: { data: { search: { nodes } }, ...rest }
})

const selectFields = (selection, source) =>
  Object.fromEntries(
    Array.from(
      selection.matchAll(/(?:(\w+):\s*)?(\w+)/g),
      ([, alias, field]) => [alias ?? field, source[field]]
    )
  )

const graphqlSelecting = profile => opts => {
  const { query } = opts.json
  const { type, avatar_url: avatarUrl, ...shared } = profile
  const source = { ...shared, __typename: type, avatarUrl }
  const [, common] = query.match(/nodes \{\s*([^.]*)\.\.\./)
  const [, fragment] = query.match(
    new RegExp(`on ${profile.type} \\{([^}]*)\\}`)
  )
  return graphql([selectFields(`${common} ${fragment}`, source)])
}

for (const profile of [KIKO_PROFILE, MICROLINK_PROFILE]) {
  test(`github with a token asks GraphQL for every field it reads from a ${profile.type}`, async t => {
    const state = createAuthenticatedGithub({
      '/graphql': graphqlSelecting(profile),
      '/search/commits': { body: { items: [] } }
    })

    t.is(await state.github(profile.email), profile.avatar_url)
  })
}

test('github with a token resolves a public email in one request', async t => {
  const state = createAuthenticatedGithub({
    '/graphql': graphql([
      { ...KIKO_PROFILE, login: 'other', email: '' },
      KIKO_PROFILE
    ])
  })

  t.is(
    await state.github('JoseFrancisco.Verdu@gmail.com'),
    KIKO_PROFILE.avatar_url
  )
  t.deepEqual(state.requests, ['/graphql'])
  t.is(state.graphql.method, 'POST')
  t.deepEqual(state.graphql.json.variables, { email: KIKO_EMAIL })
})

test('github with a token still searches commits when no user shows the email', async t => {
  const state = createAuthenticatedGithub({
    '/graphql': graphql([MICROLINK_PROFILE]),
    '/search/commits': { body: { items: [{ author: KIKO_PROFILE }] } }
  })

  t.is(await state.github(MICROLINK_PROFILE.email), KIKO_PROFILE.avatar_url)
  t.deepEqual(state.requests, ['/graphql', '/search/commits'])
})

test('github with a token reports an email nobody uses as not found', async t => {
  const state = createAuthenticatedGithub({
    '/graphql': graphql([]),
    '/search/commits': { body: { items: [] } }
  })

  t.is(await state.github('nobody@example.com'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

for (const [label, answer] of [
  [
    'an organization refuses the token',
    graphql([null], { errors: [{ type: 'FORBIDDEN' }] })
  ],
  [
    'an organization hides its email behind an error',
    graphql([{ ...MICROLINK_PROFILE, email: null }], {
      errors: [{ type: 'FORBIDDEN' }]
    })
  ],
  [
    'GraphQL answers with errors only',
    { body: { errors: [{ type: 'RATE_LIMITED' }] } }
  ],
  ['GraphQL is down', { statusCode: 502, body: { message: 'Bad Gateway' } }],
  ['GraphQL leaves an account out without an error', graphql([null])],
  [
    'GraphQL answers with a gateway page',
    () => {
      throw Object.assign(new Error('Unexpected token <'), {
        code: 'ERR_BODY_PARSE_FAILURE',
        response: { statusCode: 502 }
      })
    }
  ],
  [
    'the GraphQL request fails',
    () => {
      throw Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' })
    }
  ]
]) {
  test(`github with a token uses the user search when ${label}`, async t => {
    const state = createAuthenticatedGithub({
      '/graphql': answer,
      '/search/users': { body: { items: [{ login: 'microlinkhq' }] } },
      '/users/microlinkhq': { body: MICROLINK_PROFILE },
      '/search/commits': { body: { items: [] } }
    })

    t.is(
      await state.github(MICROLINK_PROFILE.email),
      MICROLINK_PROFILE.avatar_url
    )
  })
}

test('github with a token reports a GraphQL page that is not JSON as blocked', async t => {
  const state = createAuthenticatedGithub({
    '/graphql': () => {
      throw Object.assign(new Error('Unexpected token <'), {
        code: 'ERR_BODY_PARSE_FAILURE',
        response: { statusCode: 200 }
      })
    }
  })

  t.is(await state.github(KIKO_EMAIL), undefined)
  t.true(state.outcome.error.blocked)
  t.deepEqual(state.requests, ['/graphql'])
})

test('github with a token reports a refused GraphQL request as blocked', async t => {
  const state = createAuthenticatedGithub({
    '/graphql': {
      statusCode: 403,
      body: { message: 'You have exceeded a secondary rate limit' }
    }
  })

  t.is(await state.github(KIKO_EMAIL), undefined)
  t.true(state.outcome.error.blocked)
  t.deepEqual(state.requests, ['/graphql'])
})

const NOBODY_EMAIL = 'nobody@example.test'

const NO_COMMITS = { body: { items: [] } }

const NOBODY_ANSWERS = {
  '/graphql': graphql([]),
  '/search/commits': NO_COMMITS
}

const inTurn =
  (...answers) =>
    () =>
      answers.shift()()

test('github remembers an email nobody uses, whatever its case', async t => {
  const state = createAuthenticatedGithub(NOBODY_ANSWERS)

  await state.github(NOBODY_EMAIL)
  await state.github(NOBODY_EMAIL.toUpperCase())

  t.is(state.outcome.value, NOT_FOUND)
  t.deepEqual(state.requests, ['/graphql', '/search/commits'])
})

test('github remembers an email without storing it', async t => {
  const store = new Map()
  const state = createAuthenticatedGithub(NOBODY_ANSWERS, { store })

  await state.github(NOBODY_EMAIL)

  t.is(store.size, 1)
  t.false(JSON.stringify([...store]).includes('nobody'))
})

test('github searches a remembered email again once the cache entry expires', async t => {
  const state = createAuthenticatedGithub(NOBODY_ANSWERS, { ttl: 1 })

  await state.github(NOBODY_EMAIL)
  await delay(5)
  await state.github(NOBODY_EMAIL)

  t.is(state.requests.length, 4)
})

for (const [name, answer] of [
  ['refused', () => ({ statusCode: 403, body: { message: 'slow down' } })],
  ['failed', () => ({ statusCode: 502, body: { message: 'bad gateway' } })],
  ['incomplete', () => ({ body: { incomplete_results: true, items: [] } })],
  ['answered as missing', () => ({ statusCode: 404, body: {} })],
  ['answered as gone', () => ({ statusCode: 410, body: {} })],
  [
    'not sent',
    () => {
      throw new Error('skipped')
    }
  ]
]) {
  test(`github never remembers an email whose search was ${name}`, async t => {
    const store = new Map()
    const state = createAuthenticatedGithub(
      {
        '/graphql': graphql([]),
        '/search/commits': inTurn(answer, () => ({
          body: { items: [{ author: KIKO_PROFILE }] }
        }))
      },
      { store }
    )

    await state.github(NOBODY_EMAIL)
    t.is(store.size, 0)
    t.is(await state.github(NOBODY_EMAIL), KIKO_PROFILE.avatar_url)
  })
}

for (const [name, answer] of [
  ['errored', { body: { errors: [{ type: 'RATE_LIMITED' }] } }],
  ['answered with an error status', { statusCode: 502, ...graphql([]) }],
  [
    'failed',
    () => {
      throw Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' })
    }
  ]
]) {
  test(`github searches again when GraphQL ${name} for an email nobody shows`, async t => {
    const state = createAuthenticatedGithub({
      '/graphql': answer,
      '/search/users': { body: { items: [] } },
      '/search/commits': NO_COMMITS
    })

    await state.github(NOBODY_EMAIL)
    await state.github(NOBODY_EMAIL)

    t.is(state.outcome.value, NOT_FOUND)
    t.is(state.requests.length, 6)
  })
}

test('github remembers a miss found through a proxy tier', async t => {
  const state = createAuthenticatedGithub(NOBODY_ANSWERS, undefined, {
    tier: 'datacenter'
  })

  await state.github(NOBODY_EMAIL)
  await state.github(NOBODY_EMAIL)

  t.is(state.requests.length, 2)
})

test('github answers a tokenless lookup from a miss a token lookup remembered', async t => {
  const store = new Map()
  const authenticated = createAuthenticatedGithub(NOBODY_ANSWERS, { store })
  const anonymous = captureOutcome()
  const anonymousGithub = createGithub(
    async url => {
      throw new Error(`Unexpected URL: ${url}`)
    },
    anonymous.onFetch,
    { store }
  )

  await authenticated.github(NOBODY_EMAIL)
  await anonymousGithub(NOBODY_EMAIL)

  t.is(anonymous.outcome.value, NOT_FOUND)
})

test('github searches when the cached entry cannot be read', async t => {
  const state = createAuthenticatedGithub(NOBODY_ANSWERS, {
    store: { get: () => 'unreadable', set: () => {}, delete: () => {} }
  })

  await state.github(NOBODY_EMAIL)

  t.is(state.outcome.value, NOT_FOUND)
  t.deepEqual(state.requests, ['/graphql', '/search/commits'])
})

test('github searches when the cache never answers', async t => {
  const stall = () => new Promise(() => {})
  const state = createAuthenticatedGithub(NOBODY_ANSWERS, {
    store: { get: stall, set: stall, delete: stall }
  })

  await state.github(NOBODY_EMAIL)

  t.is(state.outcome.value, NOT_FOUND)
  t.deepEqual(state.requests, ['/graphql', '/search/commits'])
})

test('github never remembers an email searched without a token', async t => {
  const store = new Map()
  const anonymous = captureOutcome()
  const anonymousGithub = createGithub(
    async () => ({ statusCode: 200, body: { items: [] } }),
    anonymous.onFetch,
    { store }
  )
  const authenticated = createAuthenticatedGithub(
    { '/graphql': graphql([KIKO_PROFILE]) },
    { store }
  )

  await anonymousGithub(KIKO_EMAIL)

  t.is(anonymous.outcome.value, NOT_FOUND)
  t.is(await authenticated.github(KIKO_EMAIL), KIKO_PROFILE.avatar_url)
})

test('github skips the commit search and remembers an email with no account', async t => {
  const state = createAuthenticatedGithub({
    '/graphql': graphql([]),
    [EMAIL_AVATAR_PATH]: emailAvatar(NO_ACCOUNT_ETAG)
  })

  await state.github('A+B@Example.com')
  await state.github('a+b@example.com')

  t.is(state.outcome.value, NOT_FOUND)
  t.deepEqual(state.requests, ['/graphql'])
  t.deepEqual(state.accountChecks, [
    ['HEAD', 'https://avatars.githubusercontent.com/u/e', 'a+b@example.com']
  ])
  t.deepEqual(state.accountCheckOpts.timeout, { request: 1000 })
})

test('github keeps the timeout and hooks of the attempt off the account check', async t => {
  const attemptHook = () => {}
  const state = createAuthenticatedGithub(NOBODY_ANSWERS, undefined, {
    gotOpts: { timeout: 8000, hooks: { beforeRequest: [attemptHook] } }
  })

  await state.github(NOBODY_EMAIL)

  t.deepEqual(state.accountCheckOpts.timeout, { request: 1000 })
  t.falsy(state.accountCheckOpts.hooks?.beforeRequest?.includes(attemptHook))
})

test('github verifies the certificate of the account check without a token', async t => {
  const state = createAuthenticatedGithub(
    {
      '/search/users': { body: { items: [] } },
      '/search/commits': { body: { items: [] } }
    },
    undefined,
    { isAuthenticated: false }
  )

  await state.github(NOBODY_EMAIL)

  t.deepEqual(state.accountCheckOpts.https, { rejectUnauthorized: true })
})

test('github keeps the organization that shows an email with no account', async t => {
  const state = createAuthenticatedGithub({
    '/graphql': graphql([MICROLINK_PROFILE]),
    [EMAIL_AVATAR_PATH]: emailAvatar(NO_ACCOUNT_ETAG)
  })

  t.is(
    await state.github(MICROLINK_PROFILE.email),
    MICROLINK_PROFILE.avatar_url
  )
})

test('github never answers with an account that no public search links to the email', async t => {
  const state = createAuthenticatedGithub({
    ...NOBODY_ANSWERS,
    [EMAIL_AVATAR_PATH]: emailAvatar('"a-picture"')
  })

  t.is(await state.github(NOBODY_EMAIL), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('github does not check the account of an email a person shows', async t => {
  const state = createAuthenticatedGithub({
    '/graphql': graphql([KIKO_PROFILE])
  })

  t.is(await state.github(KIKO_EMAIL), KIKO_PROFILE.avatar_url)
  t.deepEqual(state.accountChecks, [])
})

for (const [name, answer] of [
  ['answers another picture', emailAvatar('"another-picture"')],
  ['answers without an etag', emailAvatar(undefined)],
  ['is gone', emailAvatar(NO_ACCOUNT_ETAG, 404)],
  ['is refused', emailAvatar(NO_ACCOUNT_ETAG, 429)],
  ['fails', emailAvatar(NO_ACCOUNT_ETAG, 502)],
  [
    'times out',
    () => {
      throw Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })
    }
  ]
]) {
  test(`github searches commits when the account check ${name}`, async t => {
    const state = createAuthenticatedGithub({
      '/graphql': graphql([]),
      [EMAIL_AVATAR_PATH]: answer,
      '/search/commits': { body: { items: [{ author: KIKO_PROFILE }] } }
    })

    t.is(await state.github(KIKO_EMAIL), KIKO_PROFILE.avatar_url)
  })
}

for (const tier of ['datacenter', 'residential']) {
  test(`github does not spend a ${tier} proxy request on the account check`, async t => {
    const state = createAuthenticatedGithub(NOBODY_ANSWERS, undefined, { tier })

    await state.github(NOBODY_EMAIL)

    t.deepEqual(state.accountChecks, [])
    t.deepEqual(state.requests, ['/graphql', '/search/commits'])
  })
}
