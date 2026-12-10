'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/chesscom')

const { getAvatar, getAvatarUrl } = factory

const createChesscom = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const avatarUrl =
  'https://images.chesscomfiles.com/uploads/v1/user/15448422.88c010c1.200x200o.3c5619f5441e.png'

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

test('.getAvatarUrl builds the player API URL', t => {
  t.is(getAvatarUrl('hikaru'), 'https://api.chess.com/pub/player/hikaru')
})

test('.getAvatarUrl lowercases the username', t => {
  t.is(getAvatarUrl('Hikaru'), 'https://api.chess.com/pub/player/hikaru')
})

test('.getAvatarUrl encodes the username', t => {
  t.is(getAvatarUrl('a/b'), 'https://api.chess.com/pub/player/a%2Fb')
})

test('.getAvatar returns the avatar', t => {
  t.is(
    getAvatar({ body: { username: 'hikaru', avatar: avatarUrl }, NOT_FOUND }),
    avatarUrl
  )
})

test('.getAvatar treats a missing or empty avatar as not found', t => {
  const username = 'chessnoob123'
  t.is(getAvatar({ body: { username }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { username, avatar: null }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { username, avatar: '' }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats a body that is not a player profile as empty, so onFetch can retry it', t => {
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: '', NOT_FOUND }), undefined)
  t.is(getAvatar({ body: { avatar: avatarUrl }, NOT_FOUND }), undefined)
  t.is(
    getAvatar({
      body: { code: 0, message: 'An internal error has occurred.' },
      NOT_FOUND
    }),
    undefined
  )
})

test('chesscom resolves the avatar from the player API', async t => {
  const chesscom = createChesscom(async (url, opts) => {
    t.is(url, 'https://api.chess.com/pub/player/hikaru')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: { avatar: avatarUrl, username: 'hikaru' }
    }
  })

  t.is(await chesscom('Hikaru'), avatarUrl)
})

test('chesscom returns undefined when the player has no avatar', async t => {
  const chesscom = createChesscom(async () => ({
    statusCode: 200,
    body: { player_id: 1429386, username: 'chessnoob123' }
  }))

  t.is(await chesscom('chessnoob123'), undefined)
})

test('chesscom returns undefined when the player is missing', async t => {
  const chesscom = createChesscom(async () => ({
    statusCode: 404,
    body: { code: 0, message: 'User "missing" not found.' }
  }))

  t.is(await chesscom('missing'), undefined)
})

test('chesscom reports a player without avatar as not found, so it is not retried through a proxy', async t => {
  let outcome
  const chesscom = createChesscom(
    async () => ({ statusCode: 200, body: { username: 'chessnoob123' } }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return outcome.value
    }
  )

  await chesscom('chessnoob123')
  t.is(outcome.value, NOT_FOUND)
})

test('chesscom reports a Cloudflare 403 challenge as blocked, so onFetch can retry through a proxy', async t => {
  let outcome
  const chesscom = createChesscom(
    async () => ({ statusCode: 403, body: CLOUDFLARE_CHALLENGE }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await chesscom('hikaru'), undefined)
  t.true(outcome.error.blocked)
})

test('chesscom resolves through the proxy tier after the origin is blocked', async t => {
  const tiers = []
  const chesscom = createChesscom(
    async (url, opts) => {
      const tier = opts.agent ? 'proxy' : 'origin'
      tiers.push(tier)
      return tier === 'origin'
        ? { statusCode: 403, body: CLOUDFLARE_CHALLENGE }
        : { statusCode: 200, body: { username: 'hikaru', avatar: avatarUrl } }
    },
    async ({ attempt }) => {
      const origin = await captureAttempt({ attempt })
      if (!origin.error?.blocked) return origin.value
      return attempt({ tier: 'datacenter', gotOpts: { agent: {} } })
    }
  )

  t.is(await chesscom('hikaru'), avatarUrl)
  t.deepEqual(tiers, ['origin', 'proxy'])
})
