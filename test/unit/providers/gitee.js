'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/gitee')

const { getAvatar, getAvatarUrl } = factory

const createGitee = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const attemptOf = async (got, input) => {
  let outcome
  const gitee = createGitee(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await gitee(input)
  return outcome
}

const avatarUrl =
  'https://foruda.gitee.com/avatar/1676949889394125096/1151004_y_project_1578942802.png'

const missingUser = { statusCode: 404, body: { message: '404 Not Found' } }

test('.getAvatarUrl builds the user API URL', t => {
  t.is(getAvatarUrl('y_project'), 'https://gitee.com/api/v5/users/y_project')
})

test('.getAvatar returns the avatar_url', t => {
  t.is(
    getAvatar({
      body: { login: 'y_project', avatar_url: avatarUrl },
      NOT_FOUND
    }),
    avatarUrl
  )
})

test('.getAvatar treats a user with an empty avatar_url as not found', t => {
  t.is(
    getAvatar({ body: { login: 'y_project', avatar_url: '' }, NOT_FOUND }),
    NOT_FOUND
  )
})

test('.getAvatar treats a body that is not a user as empty', t => {
  t.is(getAvatar({ body: { avatar_url: '' }, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('gitee resolves the avatar from the user API', async t => {
  const gitee = createGitee(async (url, opts) => {
    t.is(url, 'https://gitee.com/api/v5/users/y_project')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: { login: 'y_project', avatar_url: avatarUrl }
    }
  })

  t.is(await gitee('y_project'), avatarUrl)
})

test('gitee returns undefined when the user is missing', async t => {
  const gitee = createGitee(async () => missingUser)

  t.is(await gitee('missing'), undefined)
})

test('gitee reports a missing user as not found, so it is not retried through a proxy', async t => {
  const outcome = await attemptOf(async () => missingUser, 'missing')

  t.is(outcome.value, NOT_FOUND)
})

test('gitee reports a 403 rate limit as blocked, so onFetch can retry through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 403, body: { message: 'Rate Limit Exceeded' } }),
    'y_project'
  )

  t.true(outcome.error.blocked)
})
