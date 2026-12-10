'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/note')

const { getAvatarUrl, getAvatar } = factory

const createNote = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const PROFILE_IMAGE_URL =
  'https://assets.st-note.com/production/uploads/images/93752369/profile_ae0f62081ec839762d6e066ef222a3d6.png?fit=bounds&format=jpeg&quality=85&width=330'

const DEFAULT_PROFILE_IMAGE_URL =
  'https://d2l930y2yx77uc.cloudfront.net/assets/default/default_profile_5-043439195e40e86fd7641a3a1daf982637d77ec6f14b67d3fc98ab92374404ac.png'

test('.getAvatarUrl builds encoded creator API URL', t => {
  t.is(getAvatarUrl('info'), 'https://note.com/api/v2/creators/info')
  t.is(getAvatarUrl('a/b'), 'https://note.com/api/v2/creators/a%2Fb')
})

test('.getAvatar returns profileImageUrl as served', t => {
  t.is(
    getAvatar({
      body: { data: { profileImageUrl: PROFILE_IMAGE_URL } },
      NOT_FOUND
    }),
    PROFILE_IMAGE_URL
  )
})

test('.getAvatar treats the default profile image as not found', t => {
  t.is(
    getAvatar({
      body: { data: { profileImageUrl: DEFAULT_PROFILE_IMAGE_URL } },
      NOT_FOUND
    }),
    NOT_FOUND
  )
})

test('.getAvatar treats a creator without profile image as not found', t => {
  t.is(
    getAvatar({ body: { data: { profileImageUrl: null } }, NOT_FOUND }),
    NOT_FOUND
  )
  t.is(
    getAvatar({ body: { data: { profileImageUrl: '' } }, NOT_FOUND }),
    NOT_FOUND
  )
})

test('.getAvatar returns undefined for empty or malformed payloads', t => {
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
  t.is(
    getAvatar({ body: { data: 'リソースが見つかりません' }, NOT_FOUND }),
    undefined
  )
})

test('note resolves the creator profile image', async t => {
  const note = createNote(async (url, opts) => {
    t.is(url, 'https://note.com/api/v2/creators/info')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)
    return {
      statusCode: 200,
      body: { data: { profileImageUrl: PROFILE_IMAGE_URL } }
    }
  })

  t.is(await note('info'), PROFILE_IMAGE_URL)
})

test('note returns undefined when the creator uses the default image', async t => {
  const note = createNote(async () => ({
    statusCode: 200,
    body: { data: { profileImageUrl: DEFAULT_PROFILE_IMAGE_URL } }
  }))

  t.is(await note('toi_likes'), undefined)
})

test('note returns undefined when the creator is missing', async t => {
  const note = createNote(async () => ({
    statusCode: 404,
    body: { data: 'リソースが見つかりません' }
  }))

  t.is(await note('missing'), undefined)
})

test('note reports a definitive miss as not found, so it is not retried through a proxy', async t => {
  let outcome
  const provider = createNote(
    async () => ({
      statusCode: 404,
      body: { data: 'リソースが見つかりません' }
    }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  t.is(await provider('missing'), undefined)
  t.is(outcome.value, NOT_FOUND)
})

test('note reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  let outcome
  const provider = createNote(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await provider('missing'), undefined)
  t.true(outcome.error.blocked)
})
