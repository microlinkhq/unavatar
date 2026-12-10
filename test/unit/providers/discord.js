'use strict'

const cheerio = require('cheerio')
const sinon = require('sinon')
const { default: test } = require('ava')

const getOgImage = require('../../../src/util/get-og-image')
const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')

const factory = require('../../../src/providers/discord')

const { getAvatarUrl, getGuildIdFromOgImage, getInviteCode, getInviteUrl } =
  factory

const SPLASH_OG_IMAGE =
  'https://cdn.discordapp.com/splashes/639065840754622475/9a447505db14c30c89483fe4f32a5876.jpg?size=512'

const ICON_URL =
  'https://cdn.discordapp.com/icons/639065840754622475/478c3c7a8bdb680844442050c4ead285.webp'

const htmlProviderWithOgImage =
  ogImage =>
    ({ getter }) =>
      async () =>
        getter(cheerio.load(`<meta property="og:image" content="${ogImage}" />`))

const createDiscord = ({ got, onFetch, createHtmlProvider }) =>
  factory({
    ...createApiProviderCtx({ got, onFetch }),
    createHtmlProvider:
      createHtmlProvider ?? htmlProviderWithOgImage(SPLASH_OG_IMAGE),
    getOgImage
  })

test('.getInviteCode from raw invite code', t => {
  t.is(getInviteCode('eret'), 'eret')
})

test('.getInviteCode from discord.com invite URL', t => {
  t.is(getInviteCode('https://discord.com/invite/eret'), 'eret')
})

test('.getInviteCode from discord.gg invite URL', t => {
  t.is(getInviteCode('https://discord.gg/eret?event=123'), 'eret')
})

test('.getInviteCode returns undefined for non-Discord URL', t => {
  t.is(getInviteCode('https://example.com/invite/eret'), undefined)
})

test('.getInviteCode returns undefined for unsupported Discord path', t => {
  t.is(getInviteCode('https://discord.com/channels/123'), undefined)
})

test('.getInviteUrl builds canonical Discord invite URL', t => {
  t.is(
    getInviteUrl('https://discord.gg/eret'),
    'https://discord.com/invite/eret'
  )
})

test('.getOgImage extracts og:image from Discord invite HTML', t => {
  const $ = cheerio.load(
    '<html><head>' +
      '<meta property="og:image" content="https://cdn.discordapp.com/splashes/639065840754622475/9a447505db14c30c89483fe4f32a5876.jpg?size=512" />' +
      '</head></html>'
  )

  t.is(
    getOgImage($),
    'https://cdn.discordapp.com/splashes/639065840754622475/9a447505db14c30c89483fe4f32a5876.jpg?size=512'
  )
})

test('.getGuildIdFromOgImage extracts guild id from splash URL', t => {
  t.is(
    getGuildIdFromOgImage(
      'https://cdn.discordapp.com/splashes/639065840754622475/9a447505db14c30c89483fe4f32a5876.jpg?size=512'
    ),
    '639065840754622475'
  )
})

test('.getAvatarUrl transforms invite og:image + icon hash to Discord icon URL', t => {
  t.is(
    getAvatarUrl({
      ogImage:
        'https://cdn.discordapp.com/splashes/639065840754622475/9a447505db14c30c89483fe4f32a5876.jpg?size=512',
      iconHash: '478c3c7a8bdb680844442050c4ead285'
    }),
    'https://cdn.discordapp.com/icons/639065840754622475/478c3c7a8bdb680844442050c4ead285.webp'
  )
})

test('.getAvatarUrl prefers API guild id when og:image is not a splash URL', t => {
  t.is(
    getAvatarUrl({
      guildId: '639065840754622475',
      ogImage:
        'https://cdn.discordapp.com/icons/639065840754622475/478c3c7a8bdb680844442050c4ead285.webp?size=512',
      iconHash: '478c3c7a8bdb680844442050c4ead285'
    }),
    'https://cdn.discordapp.com/icons/639065840754622475/478c3c7a8bdb680844442050c4ead285.webp'
  )
})

test('provider resolves guild icon URL from invite page + API metadata', async t => {
  let htmlProviderCalled = false

  const createHtmlProvider =
    ({ name, url, getter }) =>
      async input => {
        htmlProviderCalled = true
        t.is(name, 'discord')
        t.is(url(input), 'https://discord.com/invite/eret')

        const $ = cheerio.load(
          '<meta property="og:image" content="https://cdn.discordapp.com/icons/639065840754622475/478c3c7a8bdb680844442050c4ead285.webp?size=512" />'
        )
        return getter($)
      }

  const got = sinon.stub().resolves({
    statusCode: 200,
    body: {
      code: 'eret',
      guild: {
        id: '639065840754622475',
        icon: '478c3c7a8bdb680844442050c4ead285'
      }
    }
  })

  const discord = createDiscord({ createHtmlProvider, got })
  const avatarUrl = await discord('eret')

  t.true(htmlProviderCalled)
  t.is(
    avatarUrl,
    'https://cdn.discordapp.com/icons/639065840754622475/478c3c7a8bdb680844442050c4ead285.webp'
  )
  t.true(got.calledOnce)
  t.is(
    got.firstCall.args[0],
    'https://discord.com/api/v9/invites/eret?with_counts=true&with_expiration=true'
  )
  t.is(got.firstCall.args[1].responseType, 'json')
  t.false(got.firstCall.args[1].throwHttpErrors)
})

test('provider returns undefined when invite page is not found', async t => {
  const got = sinon.stub()
  const discord = createDiscord({
    createHtmlProvider: () => async () => undefined,
    got
  })
  const avatarUrl = await discord('eret')
  t.is(avatarUrl, undefined)
  t.false(got.called)
})

test('provider returns undefined when API metadata is not found', async t => {
  const got = sinon.stub().resolves({ statusCode: 404, body: {} })

  const discord = createDiscord({ got })

  const avatarUrl = await discord('eret')

  t.is(avatarUrl, undefined)
  t.true(got.calledOnce)
})

const { getAvatar } = factory

test('.getAvatar treats an invite without a guild icon as not found', t => {
  t.is(
    getAvatar({
      body: { code: 'eret', guild: { id: '1', icon: null } },
      NOT_FOUND
    }),
    NOT_FOUND
  )
  t.is(
    getAvatar({ body: { code: 'eret', channel: { type: 3 } }, NOT_FOUND }),
    NOT_FOUND
  )
})

test('.getAvatar treats a body that is not an invite as empty, so onFetch can retry it', t => {
  t.is(getAvatar({ body: {}, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
  t.is(
    getAvatar({ body: { guild: { id: '1', icon: null } }, NOT_FOUND }),
    undefined
  )
})

test('provider falls back to the og:image guild id when the API omits it', async t => {
  const discord = createDiscord({
    got: sinon.stub().resolves({
      statusCode: 200,
      body: {
        code: 'eret',
        guild: { icon: '478c3c7a8bdb680844442050c4ead285' }
      }
    })
  })

  t.is(await discord('eret'), ICON_URL)
})

for (const [title, response] of [
  ['an unknown invite', { statusCode: 404, body: { code: 10006 } }],
  ['an invite that is gone', { statusCode: 410, body: {} }],
  [
    'a guild without icon',
    { statusCode: 200, body: { code: 'eret', guild: { id: '1', icon: null } } }
  ]
]) {
  test(`provider reports ${title} as not found, so it is not retried through a proxy`, async t => {
    let outcome
    const discord = createDiscord({
      got: sinon.stub().resolves(response),
      onFetch: async ({ attempt }) => {
        outcome = await captureAttempt({ attempt })
        return outcome.value
      }
    })

    t.is(await discord('eret'), undefined)
    t.is(outcome.value, NOT_FOUND)
  })
}

test('provider reports a rate-limited invite API as blocked', async t => {
  let outcome
  const discord = createDiscord({
    got: sinon.stub().resolves({ statusCode: 429, body: { retry_after: 5 } }),
    onFetch: async ({ attempt, kind }) => {
      outcome = await captureAttempt({ attempt })
      t.is(kind, 'api')
      return undefined
    }
  })

  t.is(await discord('eret'), undefined)
  t.true(outcome.error.blocked)
})

test('provider passes the request context to both lookups', async t => {
  const context = { req: { query: { proxy: 'true' } } }
  const contexts = []
  const discord = createDiscord({
    createHtmlProvider:
      ({ getter }) =>
        async (input, htmlContext) => {
          contexts.push(htmlContext)
          return getter(
            cheerio.load(
            `<meta property="og:image" content="${SPLASH_OG_IMAGE}" />`
            )
          )
        },
    got: sinon.stub().resolves({
      statusCode: 200,
      body: {
        code: 'eret',
        guild: { icon: '478c3c7a8bdb680844442050c4ead285' }
      }
    }),
    onFetch: async ({ attempt, req }) => {
      contexts.push({ req })
      return attempt()
    }
  })

  t.is(await discord('eret', context), ICON_URL)
  t.is(contexts.length, 2)
  t.true(contexts.every(({ req }) => req === context.req))
})

test('discord escalates an invite API 5xx instead of reporting not found', async t => {
  let outcome
  const discord = createDiscord({
    got: async () => ({ statusCode: 503, body: {} }),
    onFetch: async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  })

  t.is(await discord('eret'), undefined)
  t.is(outcome.error.code, 'empty_getter_result')
})
