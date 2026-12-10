'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/npm')

const createMockGot = responses => {
  const calls = []
  const got = async (url, opts) => {
    calls.push({ url, opts })
    for (const [pattern, response] of responses) {
      if (url.includes(pattern)) {
        return 'statusCode' in Object(response)
          ? response
          : { statusCode: 200, body: response }
      }
    }
    return { statusCode: 404, body: null }
  }
  got.calls = calls
  return got
}

const createNpmProvider = ({ constants, got, onFetch }) =>
  factory(createApiProviderCtx({ constants, got, onFetch }))

const captureOutcome = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

const searchResponse = (username, repository) => ({
  objects: [
    {
      package: {
        publisher: { username },
        links: { repository }
      }
    }
  ]
})

test('returns github avatar URL from npm registry', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      {
        objects: [
          {
            package: {
              publisher: { username: 'mafintosh' },
              links: { repository: 'git://github.com/mafintosh/pump.git' }
            }
          }
        ]
      }
    ]
  ])

  const npm = createNpmProvider({ constants: { AVATAR_SIZE: 400 }, got })
  const result = await npm('mafintosh')

  t.is(result, 'https://github.com/mafintosh.png?size=400')
})

test('strips @ prefix from input', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      {
        objects: [
          {
            package: {
              publisher: { username: 'kikobeats' },
              links: { repository: 'https://github.com/kikobeats/emojis-list' }
            }
          }
        ]
      }
    ]
  ])

  const npm = createNpmProvider({ constants: { AVATAR_SIZE: 400 }, got })
  const result = await npm('@kikobeats')

  t.is(result, 'https://github.com/kikobeats.png?size=400')
})

test('filters packages by publisher username', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      {
        objects: [
          {
            package: {
              publisher: { username: 'other-user' },
              links: { repository: 'https://github.com/other-user/pkg.git' }
            }
          },
          {
            package: {
              publisher: { username: 'mafintosh' },
              links: { repository: 'https://github.com/mafintosh/pump.git' }
            }
          }
        ]
      }
    ]
  ])

  const npm = createNpmProvider({ constants: { AVATAR_SIZE: 400 }, got })
  const result = await npm('mafintosh')

  t.is(result, 'https://github.com/mafintosh.png?size=400')
})

test('returns gitlab avatar URL when repo is on gitlab', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      {
        objects: [
          {
            package: {
              publisher: { username: 'dmfay' },
              links: {
                repository: 'git+https://gitlab.com/dmfay/massive-js.git'
              }
            }
          }
        ]
      }
    ],
    [
      'gitlab.com/api/v4',
      [
        {
          avatar_url:
            'https://gitlab.com/uploads/-/system/user/avatar/920703/avatar.png'
        }
      ]
    ]
  ])

  const npm = createNpmProvider({ constants: { AVATAR_SIZE: 400 }, got })
  const result = await npm('dmfay')

  t.is(
    result,
    'https://gitlab.com/uploads/-/system/user/avatar/920703/avatar.png'
  )
})

test('prefers github over gitlab when both exist', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      {
        objects: [
          {
            package: {
              publisher: { username: 'user' },
              links: { repository: 'https://gitlab.com/user/pkg1.git' }
            }
          },
          {
            package: {
              publisher: { username: 'user' },
              links: { repository: 'https://github.com/user/pkg2.git' }
            }
          }
        ]
      }
    ]
  ])

  const npm = createNpmProvider({ constants: { AVATAR_SIZE: 400 }, got })
  const result = await npm('user')

  t.is(result, 'https://github.com/user.png?size=400')
})

test('returns undefined when no repository found', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      {
        objects: [
          {
            package: {
              publisher: { username: 'noghuser' },
              links: { npm: 'https://www.npmjs.com/package/foo' }
            }
          }
        ]
      }
    ]
  ])

  const npm = createNpmProvider({ constants: { AVATAR_SIZE: 400 }, got })
  const result = await npm('noghuser')

  t.is(result, undefined)
})

test('returns undefined when no packages found', async t => {
  const got = createMockGot([['registry.npmjs.org', { objects: [] }]])

  const npm = createNpmProvider({ constants: { AVATAR_SIZE: 400 }, got })
  const result = await npm('nonexistent')

  t.is(result, undefined)
})

test('requests the registry search for the maintainer', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      searchResponse('mafintosh', 'git://github.com/mafintosh/pump.git')
    ]
  ])

  const npm = createNpmProvider({ constants: { AVATAR_SIZE: 400 }, got })
  await npm('@mafintosh')

  t.deepEqual(
    got.calls.map(({ url }) => url),
    [
      'https://registry.npmjs.org/-/v1/search?text=maintainer%3Amafintosh&size=5'
    ]
  )
  t.is(got.calls[0].opts.responseType, 'json')
})

test('reports a maintainer without packages as not found, so it is not retried through a proxy', async t => {
  const got = createMockGot([['registry.npmjs.org', { objects: [] }]])
  const state = captureOutcome()

  const npm = createNpmProvider({
    constants: { AVATAR_SIZE: 400 },
    got,
    onFetch: state.onFetch
  })
  t.is(await npm('nonexistent'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('reports a missing gitlab user as not found', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      searchResponse('dmfay', 'git+https://gitlab.com/dmfay/massive-js.git')
    ],
    ['gitlab.com/api/v4', []]
  ])
  const state = captureOutcome()

  const npm = createNpmProvider({
    constants: { AVATAR_SIZE: 400 },
    got,
    onFetch: state.onFetch
  })
  t.is(await npm('dmfay'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('leaves an unrecognized registry answer open to a proxy retry', async t => {
  const got = createMockGot([
    ['registry.npmjs.org', { statusCode: 503, body: {} }]
  ])
  const state = captureOutcome()

  const npm = createNpmProvider({
    constants: { AVATAR_SIZE: 400 },
    got,
    onFetch: state.onFetch
  })
  t.is(await npm('mafintosh'), undefined)
  t.false(state.outcome.error.blocked)
})

test('reports a 429 from the registry as blocked', async t => {
  const got = createMockGot([
    ['registry.npmjs.org', { statusCode: 429, body: {} }]
  ])
  const state = captureOutcome()

  const npm = createNpmProvider({
    constants: { AVATAR_SIZE: 400 },
    got,
    onFetch: state.onFetch
  })
  t.is(await npm('mafintosh'), undefined)
  t.true(state.outcome.error.blocked)
})

test('reports a 403 from the gitlab lookup as blocked', async t => {
  const got = createMockGot([
    [
      'registry.npmjs.org',
      searchResponse('dmfay', 'git+https://gitlab.com/dmfay/massive-js.git')
    ],
    [
      'gitlab.com/api/v4',
      { statusCode: 403, body: '<html>Just a moment...</html>' }
    ]
  ])
  const state = captureOutcome()

  const npm = createNpmProvider({
    constants: { AVATAR_SIZE: 400 },
    got,
    onFetch: state.onFetch
  })
  t.is(await npm('dmfay'), undefined)
  t.true(state.outcome.error.blocked)
})

const gitlabMaintainer = searchResponse(
  'dmfay',
  'git+https://gitlab.com/dmfay/massive-js.git'
)

test('escalates a gitlab user lookup that answers 5xx instead of reporting not found', async t => {
  const state = captureOutcome()
  const npm = createNpmProvider({
    got: createMockGot([
      ['registry.npmjs.org', gitlabMaintainer],
      [
        'gitlab.com/api/v4',
        { statusCode: 503, body: [{ avatar_url: 'https://gitlab.com/a.png' }] }
      ]
    ]),
    onFetch: state.onFetch
  })

  t.is(await npm('dmfay'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('escalates a gitlab user lookup that answers without a list instead of reporting not found', async t => {
  const state = captureOutcome()
  const npm = createNpmProvider({
    got: createMockGot([
      ['registry.npmjs.org', gitlabMaintainer],
      ['gitlab.com/api/v4', { message: 'unexpected' }]
    ]),
    onFetch: state.onFetch
  })

  t.is(await npm('dmfay'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('reports a gitlab avatar_url that is not a string as not found', async t => {
  const state = captureOutcome()
  const npm = createNpmProvider({
    got: createMockGot([
      ['registry.npmjs.org', gitlabMaintainer],
      ['gitlab.com/api/v4', [{ avatar_url: 42 }]]
    ]),
    onFetch: state.onFetch
  })

  t.is(await npm('dmfay'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('escalates a registry search that answers 5xx instead of reading its body', async t => {
  const state = captureOutcome()
  const npm = createNpmProvider({
    got: createMockGot([
      ['registry.npmjs.org', { statusCode: 503, body: gitlabMaintainer }],
      ['gitlab.com/api/v4', [{ avatar_url: 'https://gitlab.com/a.png' }]]
    ]),
    onFetch: state.onFetch
  })

  t.is(await npm('dmfay'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('escalates a registry search that answers without objects instead of reporting not found', async t => {
  const state = captureOutcome()
  const npm = createNpmProvider({
    got: createMockGot([['registry.npmjs.org', { total: 0 }]]),
    onFetch: state.onFetch
  })

  t.is(await npm('dmfay'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

for (const statusCode of [404, 410]) {
  test(`reports a ${statusCode} registry search as not found`, async t => {
    const state = captureOutcome()
    const npm = createNpmProvider({
      got: createMockGot([['registry.npmjs.org', { statusCode, body: {} }]]),
      onFetch: state.onFetch
    })

    t.is(await npm('dmfay'), undefined)
    t.is(state.outcome.value, NOT_FOUND)
  })

  test(`reports a ${statusCode} gitlab user lookup as not found`, async t => {
    const state = captureOutcome()
    const npm = createNpmProvider({
      got: createMockGot([
        ['registry.npmjs.org', gitlabMaintainer],
        ['gitlab.com/api/v4', { statusCode, body: {} }]
      ]),
      onFetch: state.onFetch
    })

    t.is(await npm('dmfay'), undefined)
    t.is(state.outcome.value, NOT_FOUND)
  })
}
