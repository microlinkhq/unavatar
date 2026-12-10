'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/netease-music')

const { getAvatar, getAvatarUrl } = factory

const createNeteaseMusic = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const avatarUrl =
  'http://p1.music.126.net/ZN_BmYYBfuXtphZaGRCkbg==/109951169598555174.jpg'

const httpsAvatarUrl =
  'https://p1.music.126.net/ZN_BmYYBfuXtphZaGRCkbg==/109951169598555174.jpg'

test('.getAvatarUrl builds the user detail API URL', t => {
  t.is(
    getAvatarUrl('32953014'),
    'https://music.163.com/api/v1/user/detail/32953014'
  )
})

test('.getAvatar upgrades the avatar URL to https', t => {
  t.is(
    getAvatar({ body: { profile: { avatarUrl } }, NOT_FOUND }),
    httpsAvatarUrl
  )
})

test('.getAvatar treats the missing user code as not found', t => {
  t.is(getAvatar({ body: { code: 404 }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats the invalid user id code as not found', t => {
  t.is(
    getAvatar({ body: { code: 400, message: '参数错误' }, NOT_FOUND }),
    NOT_FOUND
  )
})

test('.getAvatar treats a profile without avatar as not found', t => {
  t.is(getAvatar({ body: { profile: {} }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats a body without profile as an unexpected shape', t => {
  t.is(getAvatar({ body: { code: 200 }, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('netease-music resolves the avatar from the user detail API', async t => {
  const neteaseMusic = createNeteaseMusic(async (url, opts) => {
    t.is(url, 'https://music.163.com/api/v1/user/detail/32953014')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return { statusCode: 200, body: { profile: { avatarUrl } } }
  })

  t.is(await neteaseMusic('32953014'), httpsAvatarUrl)
})

test('netease-music returns undefined when the user is missing', async t => {
  const neteaseMusic = createNeteaseMusic(async () => ({
    statusCode: 200,
    body: { code: 404 }
  }))

  t.is(await neteaseMusic('999999999999'), undefined)
})

test('netease-music reports a definitive miss as not found, so it is not retried through a proxy', async t => {
  let outcome
  const provider = createNeteaseMusic(
    async () => ({ statusCode: 200, body: { code: 404 } }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await provider('999999999999'), undefined)
  t.is(outcome.value, NOT_FOUND)
})

test('netease-music reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  let outcome
  const provider = createNeteaseMusic(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await provider('999999999999'), undefined)
  t.true(outcome.error.blocked)
})

test('.getAvatar treats an avatarUrl that is not a string as not found', t => {
  t.is(
    getAvatar({ body: { profile: { avatarUrl: 42 } }, NOT_FOUND }),
    NOT_FOUND
  )
})
