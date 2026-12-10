'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/tieba')

const { getAvatar, getAvatarUrl, isBlocked } = factory

const createTieba = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const onFetchCapturing = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

const portrait = 'tb.1.d65fe516.CUxyCWneZ26g9_b7evuyfA'

test('.getAvatarUrl builds the user_json API URL', t => {
  t.is(
    getAvatarUrl('Mojang'),
    'https://tieba.baidu.com/i/sys/user_json?un=Mojang&ie=utf-8'
  )
})

test('.getAvatar returns the portrait URL', t => {
  const body = { creator: { portrait } }
  t.is(getAvatar(body), `https://himg.bdimg.com/sys/portrait/item/${portrait}`)
})

test('.getAvatar treats a missing portrait as a miss', t => {
  t.is(getAvatar({}), undefined)
})

test('tieba resolves the portrait from the user_json API', async t => {
  const tieba = createTieba(async (url, opts) => {
    t.is(url, 'https://tieba.baidu.com/i/sys/user_json?un=Mojang&ie=utf-8')
    t.is(opts.responseType, 'text')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: JSON.stringify({ creator: { portrait } })
    }
  })

  t.is(
    await tieba('Mojang'),
    `https://himg.bdimg.com/sys/portrait/item/${portrait}`
  )
})

test('tieba always requests the API with a desktop user agent', async t => {
  const desktopUserAgents = require('top-user-agents/desktop')
  const userAgents = []
  const tieba = createTieba(async (url, opts) => {
    userAgents.push(opts.headers?.['user-agent'])
    return { statusCode: 200, body: JSON.stringify({ creator: { portrait } }) }
  })

  for (let i = 0; i < 20; i++) await tieba('Mojang')

  t.true(userAgents.every(userAgent => desktopUserAgents.includes(userAgent)))
})

test('tieba returns undefined when the response body is empty', async t => {
  const tieba = createTieba(async () => ({ statusCode: 200, body: '' }))

  t.is(await tieba('missing'), undefined)
})

test('tieba returns undefined when the response body is not JSON', async t => {
  const tieba = createTieba(async () => ({
    statusCode: 200,
    body: '<html></html>'
  }))

  t.is(await tieba('missing'), undefined)
})

test('.isBlocked flags a non-empty body that is not JSON', t => {
  t.true(isBlocked({ body: '<html></html>' }))
  t.false(isBlocked({ body: '' }))
  t.false(isBlocked({ body: JSON.stringify({ creator: { portrait } }) }))
})

test('tieba reports an empty body as not found, so it is not retried through a proxy', async t => {
  const state = onFetchCapturing()
  const tieba = createTieba(
    async () => ({ statusCode: 200, body: '' }),
    state.onFetch
  )

  t.is(await tieba('missing'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('tieba reports an HTML page as blocked, so onFetch can retry through a proxy', async t => {
  const state = onFetchCapturing()
  const tieba = createTieba(
    async () => ({ statusCode: 200, body: '<html>captcha</html>' }),
    state.onFetch
  )

  t.is(await tieba('Mojang'), undefined)
  t.true(state.outcome.error.blocked)
})

test('tieba reports a 403 as blocked', async t => {
  const state = onFetchCapturing()
  const tieba = createTieba(
    async () => ({ statusCode: 403, body: '' }),
    state.onFetch
  )

  t.is(await tieba('Mojang'), undefined)
  t.true(state.outcome.error.blocked)
})

test('tieba escalates a 5xx with an empty body instead of reporting not found', async t => {
  const state = onFetchCapturing()
  const tieba = createTieba(
    async () => ({ statusCode: 503, body: '' }),
    state.onFetch
  )

  t.is(await tieba('Mojang'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

for (const statusCode of [404, 410]) {
  test(`tieba reports a ${statusCode} as not found`, async t => {
    const state = onFetchCapturing()
    const tieba = createTieba(
      async () => ({ statusCode, body: '' }),
      state.onFetch
    )

    t.is(await tieba('Mojang'), undefined)
    t.is(state.outcome.value, NOT_FOUND)
  })
}

test('tieba reports a 404 with a plain-text body as not found, not as a block', async t => {
  const state = onFetchCapturing()
  const tieba = createTieba(
    async () => ({ statusCode: 404, body: 'Not Found' }),
    state.onFetch
  )

  t.is(await tieba('Mojang'), undefined)
  t.is(state.outcome.value, NOT_FOUND)
})

test('.isBlocked still reads a non-JSON 200 as a block', t => {
  t.true(isBlocked({ statusCode: 200, body: '<html>verify</html>' }))
  t.false(isBlocked({ statusCode: 404, body: 'Not Found' }))
  t.false(isBlocked({ statusCode: 410, body: 'Gone' }))
})
