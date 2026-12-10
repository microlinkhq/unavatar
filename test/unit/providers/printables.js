'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/printables')

const { getAvatar, normalizeHandle } = factory

const createPrintables = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const avatarPath = 'media/auth/avatars/cd/cd02bb1d.jpg'
const avatarUrl = `https://media.printables.com/${avatarPath}`

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const searchBody = {
  data: {
    result: {
      items: [{ handle: 'DukeDoks', avatarFilePath: avatarPath }]
    }
  }
}

test('.normalizeHandle strips a leading @', t => {
  t.is(normalizeHandle('@DukeDoks'), 'DukeDoks')
  t.is(normalizeHandle('DukeDoks'), 'DukeDoks')
  t.is(normalizeHandle(' @DukeDoks '), 'DukeDoks')
})

test('.getAvatar returns the media URL for an exact handle', t => {
  t.is(
    getAvatar({ body: searchBody, handle: 'DukeDoks', NOT_FOUND }),
    avatarUrl
  )
})

test('.getAvatar matches handle case-insensitively', t => {
  t.is(
    getAvatar({ body: searchBody, handle: 'dukedoks', NOT_FOUND }),
    avatarUrl
  )
})

test('.getAvatar ignores other search hits', t => {
  t.is(
    getAvatar({
      body: {
        data: {
          result: {
            items: [
              { handle: 'Duke', avatarFilePath: 'media/other.jpg' },
              { handle: 'DukeDoks', avatarFilePath: avatarPath }
            ]
          }
        }
      },
      handle: 'DukeDoks',
      NOT_FOUND
    }),
    avatarUrl
  )
})

test('.getAvatar treats a missing user or avatar as not found', t => {
  t.is(
    getAvatar({
      body: { data: { result: { items: [] } } },
      handle: 'DukeDoks',
      NOT_FOUND
    }),
    NOT_FOUND
  )
  t.is(
    getAvatar({
      body: { data: { result: { items: [{ handle: 'DukeDoks' }] } } },
      handle: 'DukeDoks',
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats an unexpected body as empty', t => {
  t.is(getAvatar({ body: {}, handle: 'DukeDoks', NOT_FOUND }), undefined)
  t.is(
    getAvatar({ body: { errors: [{}] }, handle: 'DukeDoks', NOT_FOUND }),
    undefined
  )
})

test('printables resolves the avatar from GraphQL', async t => {
  const printables = createPrintables(async (url, opts) => {
    t.is(url, 'https://api.printables.com/graphql/')
    t.is(opts.method, 'POST')
    t.is(opts.responseType, 'json')
    t.is(opts.headers.origin, 'https://www.printables.com')
    t.is(opts.json.variables.query, 'DukeDoks')
    return { statusCode: 200, body: searchBody }
  })

  t.is(await printables('@DukeDoks'), avatarUrl)
})

test('printables skips the request for an empty handle', async t => {
  let calls = 0
  const printables = createPrintables(async () => {
    calls++
    return { statusCode: 200, body: searchBody }
  })

  t.is(await printables(' @ '), undefined)
  t.is(calls, 0)
})

test('printables returns undefined when the user is missing', async t => {
  const printables = createPrintables(async () => ({
    statusCode: 200,
    body: { data: { result: { items: [] } } }
  }))

  t.is(await printables('missing'), undefined)
})

test('printables reports a missing user as not found, so it is not retried through a proxy', async t => {
  let outcome
  const printables = createPrintables(
    async () => ({
      statusCode: 200,
      body: { data: { result: { items: [] } } }
    }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  await printables('missing')
  t.is(outcome.value, NOT_FOUND)
})

test('printables reports a Cloudflare 403 challenge as blocked', async t => {
  let outcome
  const printables = createPrintables(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await printables('DukeDoks'), undefined)
  t.true(outcome.error.blocked)
})

test('printables escalates a 5xx instead of reporting not found', async t => {
  let outcome
  const printables = createPrintables(
    async () => ({ statusCode: 503, body: {} }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await printables('prusa'), undefined)
  t.is(outcome.error.code, 'empty_getter_result')
})

for (const statusCode of [404, 410]) {
  test(`printables reports a ${statusCode} as not found`, async t => {
    let outcome
    const printables = createPrintables(
      async () => ({ statusCode, body: {} }),
      async ({ attempt }) => {
        outcome = await captureAttempt({ attempt })
        return outcome.value
      }
    )

    t.is(await printables('prusa'), undefined)
    t.is(outcome.value, NOT_FOUND)
  })
}
