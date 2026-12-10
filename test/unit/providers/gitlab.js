'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/gitlab')

const { getAvatar, getGroupAvatarUrl, getUserAvatarUrl } = factory

const createGitLab = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const captureOutcome = () => {
  const state = {}
  state.onFetch = async ({ attempt }) => {
    state.outcome = await captureAttempt({ attempt })
    return state.outcome.value
  }
  return state
}

const userAvatarUrl =
  'https://gitlab.com/uploads/-/system/user/avatar/493584/avatar.png'
const groupAvatarUrl =
  'https://gitlab.com/uploads/-/system/group/avatar/9970/project_avatar.png'

const CLOUDFLARE_CHALLENGE =
  '<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head></html>'

const MISSING_GROUP = {
  statusCode: 404,
  body: { message: '404 Group Not Found' }
}

test('.getUserAvatarUrl builds the users API URL', t => {
  t.is(
    getUserAvatarUrl('kikobeats'),
    'https://gitlab.com/api/v4/users?username=kikobeats'
  )
})

test('.getGroupAvatarUrl builds the groups API URL', t => {
  t.is(
    getGroupAvatarUrl('gitlab-org'),
    'https://gitlab.com/api/v4/groups/gitlab-org'
  )
})

test('.getAvatar returns avatar_url from a user list', t => {
  t.is(
    getAvatar({ body: [{ id: 1, avatar_url: userAvatarUrl }], NOT_FOUND }),
    userAvatarUrl
  )
})

test('.getAvatar returns avatar_url from a group', t => {
  t.is(
    getAvatar({ body: { id: 9970, avatar_url: groupAvatarUrl }, NOT_FOUND }),
    groupAvatarUrl
  )
})

test('.getAvatar treats an empty user list or a missing avatar_url as not found', t => {
  t.is(getAvatar({ body: [], NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { id: 1 }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { id: 1, avatar_url: '' }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: [{ id: 1, avatar_url: null }], NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar leaves a body that is not an account unrecognized', t => {
  for (const body of [undefined, null, {}, '<html></html>']) {
    t.is(getAvatar({ body, NOT_FOUND }), undefined)
  }
})

test('gitlab resolves the avatar from the users API', async t => {
  const gitlab = createGitLab(async (url, opts) => {
    t.is(url, 'https://gitlab.com/api/v4/users?username=kikobeats')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return { statusCode: 200, body: [{ id: 1, avatar_url: userAvatarUrl }] }
  })

  t.is(await gitlab('kikobeats'), userAvatarUrl)
})

test('gitlab falls back to the groups API', async t => {
  const urls = []
  const gitlab = createGitLab(async url => {
    urls.push(url)
    if (url.includes('/users?')) return { statusCode: 200, body: [] }
    return { statusCode: 200, body: { id: 9970, avatar_url: groupAvatarUrl } }
  })

  t.is(await gitlab('inkscape'), groupAvatarUrl)
  t.deepEqual(urls, [
    'https://gitlab.com/api/v4/users?username=inkscape',
    'https://gitlab.com/api/v4/groups/inkscape'
  ])
})

test('gitlab returns undefined when user and group are missing', async t => {
  const gitlab = createGitLab(async url =>
    url.includes('/users?') ? { statusCode: 200, body: [] } : MISSING_GROUP
  )

  t.is(await gitlab('missing'), undefined)
})

test('gitlab reports a missing user and group as not found, so it is not retried through a proxy', async t => {
  const state = captureOutcome()
  const gitlab = createGitLab(
    async url =>
      url.includes('/users?') ? { statusCode: 200, body: [] } : MISSING_GROUP,
    state.onFetch
  )

  await gitlab('missing')
  t.is(state.outcome.value, NOT_FOUND)
})

test('gitlab leaves a server error on the group lookup open to a proxy retry', async t => {
  const state = captureOutcome()
  const gitlab = createGitLab(
    async url =>
      url.includes('/users?')
        ? { statusCode: 200, body: [] }
        : { statusCode: 502, body: { message: 'bad gateway' } },
    state.onFetch
  )

  await gitlab('missing')
  t.false(state.outcome.error.blocked)
})

for (const lookup of ['/users?', '/groups/']) {
  test(`gitlab reports a 403 challenge on the ${lookup} lookup as blocked`, async t => {
    const state = captureOutcome()
    const gitlab = createGitLab(async url => {
      if (url.includes(lookup)) {
        return { statusCode: 403, body: CLOUDFLARE_CHALLENGE }
      }
      return url.includes('/users?')
        ? { statusCode: 200, body: [] }
        : MISSING_GROUP
    }, state.onFetch)

    t.is(await gitlab('kikobeats'), undefined)
    t.true(state.outcome.error.blocked)
  })
}
