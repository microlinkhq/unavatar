'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/openstreetmap')

const { OPENSTREETMAP_USER_ID_REGEX, getAvatar } = factory

const AVATAR_URL = 'https://www.gravatar.com/avatar/abc.jpg?s=100'

const createOpenStreetMap = ({ got, onFetch, createHtmlProvider }) =>
  factory({
    ...createApiProviderCtx({ got, onFetch }),
    createHtmlProvider:
      createHtmlProvider ??
      (() => async () => {
        throw new Error('html provider should not be called for a user id')
      })
  })

const captureOutcome = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

test('OPENSTREETMAP_USER_ID_REGEX matches numeric user ids', t => {
  t.true(OPENSTREETMAP_USER_ID_REGEX.test('98672'))
  t.true(OPENSTREETMAP_USER_ID_REGEX.test('0'))
  t.true(OPENSTREETMAP_USER_ID_REGEX.test('123456789'))
})

test('OPENSTREETMAP_USER_ID_REGEX rejects non-numeric input', t => {
  t.false(OPENSTREETMAP_USER_ID_REGEX.test('Terence Eden'))
  t.false(OPENSTREETMAP_USER_ID_REGEX.test('user123'))
  t.false(OPENSTREETMAP_USER_ID_REGEX.test('123abc'))
  t.false(OPENSTREETMAP_USER_ID_REGEX.test(''))
  t.false(OPENSTREETMAP_USER_ID_REGEX.test('12.34'))
})

test('.getAvatar reads the user image, not found without one, empty without a user', t => {
  t.is(
    getAvatar({ body: { user: { img: { href: AVATAR_URL } } }, NOT_FOUND }),
    AVATAR_URL
  )
  t.is(getAvatar({ body: { user: { id: 1 } }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
})

test('returns avatar URL for numeric user id', async t => {
  const provider = createOpenStreetMap({
    got: async (url, opts) => {
      t.is(url, 'https://api.openstreetmap.org/api/0.6/user/98672.json')
      t.is(opts.responseType, 'json')
      t.false(opts.throwHttpErrors)
      return { statusCode: 200, body: { user: { img: { href: AVATAR_URL } } } }
    }
  })

  t.is(await provider('98672'), AVATAR_URL)
})

test('returns avatar URL for username', async t => {
  let gotCalled = false

  const provider = createOpenStreetMap({
    got: async () => {
      gotCalled = true
    },
    createHtmlProvider: () => async input => {
      t.is(input, 'Terence Eden')
      return AVATAR_URL
    }
  })

  t.is(await provider('Terence Eden'), AVATAR_URL)
  t.false(gotCalled)
})

test('returns undefined for username when html provider does not resolve', async t => {
  const provider = createOpenStreetMap({
    got: async () => {
      throw new Error('got should not be called for username')
    },
    createHtmlProvider: () => async () => undefined
  })

  t.is(await provider('missing user'), undefined)
})

for (const [title, response] of [
  ['a missing user id', { statusCode: 404, body: {} }],
  ['a user without image', { statusCode: 200, body: { user: { id: 1 } } }]
]) {
  test(`reports ${title} as not found, so it is not retried through a proxy`, async t => {
    const state = captureOutcome()
    const provider = createOpenStreetMap({
      got: async () => response,
      onFetch: state.onFetch
    })

    t.is(await provider('999999999'), undefined)
    t.is(state.outcome.value, NOT_FOUND)
  })
}

test('reports a 403 on the user API as blocked', async t => {
  const state = captureOutcome()
  const provider = createOpenStreetMap({
    got: async () => ({ statusCode: 403, body: '' }),
    onFetch: state.onFetch
  })

  t.is(await provider('98672'), undefined)
  t.true(state.outcome.error.blocked)
})

test('passes the request context to the user API onFetch', async t => {
  const context = { req: { query: { proxy: 'true' } } }
  let received
  const provider = createOpenStreetMap({
    got: async () => ({
      statusCode: 200,
      body: { user: { img: { href: AVATAR_URL } } }
    }),
    onFetch: async ({ attempt, ...rest }) => {
      received = rest
      return attempt()
    }
  })

  t.is(await provider('98672', context), AVATAR_URL)
  t.is(received.req, context.req)
  t.is(received.provider, 'openstreetmap')
})
