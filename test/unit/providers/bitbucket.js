'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/bitbucket')

const { getAvatarUrl, getAvatar } = factory

const createBitbucket = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const CUSTOM_AVATAR_URL =
  'https://bitbucket-assetroot.s3.amazonaws.com/c/photos/2017/Oct/05/3533056382-3-atlassian-avatar_avatar.png'

const DEFAULT_AVATAR_URL =
  'https://bbc-object-storage--frontbucket.us-east-1.prod.public.atl-paas.net/000eb03325eb/img/default_workspace_avatar/workspace_code.svg'

test('.getAvatarUrl builds the workspace avatar URL', t => {
  t.is(
    getAvatarUrl('atlassian'),
    'https://bitbucket.org/workspaces/atlassian/avatar/'
  )
})

test('.getAvatarUrl encodes workspace UUIDs and unsafe characters', t => {
  t.is(
    getAvatarUrl('{02b941e3-cfaa-40f9-9a58-cec53e20bdc3}'),
    'https://bitbucket.org/workspaces/%7B02b941e3-cfaa-40f9-9a58-cec53e20bdc3%7D/avatar/'
  )
  t.is(getAvatarUrl('a/b'), 'https://bitbucket.org/workspaces/a%2Fb/avatar/')
})

test('.getAvatar returns the redirect target for a custom avatar', t => {
  t.is(getAvatar({ location: CUSTOM_AVATAR_URL, NOT_FOUND }), CUSTOM_AVATAR_URL)
})

test('.getAvatar resolves a relative redirect against bitbucket.org', t => {
  t.is(
    getAvatar({ location: '/account/atlassian/avatar/128/', NOT_FOUND }),
    'https://bitbucket.org/account/atlassian/avatar/128/'
  )
})

test('.getAvatar treats the default workspace avatar as not found', t => {
  t.is(getAvatar({ location: DEFAULT_AVATAR_URL, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar returns undefined without a redirect', t => {
  t.is(getAvatar({ location: undefined, NOT_FOUND }), undefined)
})

test('bitbucket resolves the avatar redirect without following it', async t => {
  const bitbucket = createBitbucket(async (url, opts) => {
    t.is(url, 'https://bitbucket.org/workspaces/atlassian/avatar/')
    t.is(opts.method, 'HEAD')
    t.is(opts.responseType, 'text')
    t.false(opts.followRedirect)
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 302,
      body: '',
      headers: { location: CUSTOM_AVATAR_URL }
    }
  })

  t.is(await bitbucket('atlassian'), CUSTOM_AVATAR_URL)
})

test('bitbucket returns undefined for a workspace using the default avatar', async t => {
  const bitbucket = createBitbucket(async () => ({
    statusCode: 302,
    headers: { location: DEFAULT_AVATAR_URL }
  }))

  t.is(await bitbucket('tutorials'), undefined)
})

test('bitbucket returns undefined when the workspace is missing', async t => {
  const bitbucket = createBitbucket(async () => ({
    statusCode: 404,
    headers: {}
  }))

  t.is(await bitbucket('notarealuserxyz123456789'), undefined)
})

for (const [title, response] of [
  ['a missing workspace', { statusCode: 404, body: '', headers: {} }],
  ['a workspace that is gone', { statusCode: 410, body: '', headers: {} }],
  [
    'a workspace using the default avatar',
    { statusCode: 302, body: '', headers: { location: DEFAULT_AVATAR_URL } }
  ]
]) {
  test(`bitbucket reports ${title} as not found, so it is not retried through a proxy`, async t => {
    let outcome
    const bitbucket = createBitbucket(
      async () => response,
      async ({ attempt }) => {
        outcome = await captureAttempt({ attempt })
        return outcome.value
      }
    )

    t.is(await bitbucket('tutorials'), undefined)
    t.is(outcome.value, NOT_FOUND)
  })
}

test('bitbucket reports a 403 as blocked', async t => {
  let outcome
  const bitbucket = createBitbucket(
    async () => ({ statusCode: 403, body: '', headers: {} }),
    async ({ attempt }) => {
      outcome = await captureAttempt({ attempt })
      return undefined
    }
  )

  t.is(await bitbucket('atlassian'), undefined)
  t.true(outcome.error.blocked)
})
