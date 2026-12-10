'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/dockerhub')
const constants = require('../../../src/constant')

const { getAvatarUrl, getAvatar, getMaxResGravatarUrl } = factory

const createDockerHub = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch, constants }))

const attemptOf = async (got, input) => {
  let outcome
  const dockerhub = createDockerHub(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await dockerhub(input)
  return outcome
}

const GRAVATAR_URL =
  'https://www.gravatar.com/avatar/56b6e15d486f6407690a6cb56e3fa68e?s=80&r=g&d=mm'

const MAX_RES_GRAVATAR_URL =
  'https://www.gravatar.com/avatar/56b6e15d486f6407690a6cb56e3fa68e?s=400&r=g&d=404'

const ID = 'fcc450c33ce6435d922611cceaa036d1'

test('.getAvatarUrl builds encoded user API URL', t => {
  t.is(
    getAvatarUrl('linux/server'),
    'https://hub.docker.com/v2/users/linux%2Fserver/'
  )
})

test('.getMaxResGravatarUrl asks for the largest size and a 404 instead of a placeholder', t => {
  t.is(
    getMaxResGravatarUrl({ constants, input: GRAVATAR_URL }),
    MAX_RES_GRAVATAR_URL
  )
})

test('.getAvatar treats a profile without gravatar as not found', t => {
  t.is(
    getAvatar({ body: { id: ID, gravatar_url: '' }, constants, NOT_FOUND }),
    NOT_FOUND
  )
})

test('.getAvatar treats a body that is not a profile as empty', t => {
  t.is(getAvatar({ body: {}, constants, NOT_FOUND }), undefined)
  t.is(getAvatar({ body: undefined, constants, NOT_FOUND }), undefined)
})

test('dockerhub resolves gravatar_url from user profile', async t => {
  const dockerhub = createDockerHub(async (url, opts) => {
    t.is(url, 'https://hub.docker.com/v2/users/docker/')
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return { statusCode: 200, body: { id: ID, gravatar_url: GRAVATAR_URL } }
  })

  t.is(await dockerhub('docker'), MAX_RES_GRAVATAR_URL)
})

test('dockerhub returns undefined when profile has no avatar', async t => {
  const dockerhub = createDockerHub(async () => ({
    statusCode: 200,
    body: { id: ID, gravatar_url: '' }
  }))

  t.is(await dockerhub('kikobeats'), undefined)
})

test('dockerhub returns undefined when profile is missing', async t => {
  const dockerhub = createDockerHub(async () => ({
    statusCode: 404,
    body: { message: 'User not found' }
  }))

  t.is(await dockerhub('missing'), undefined)
})

test('dockerhub reports a missing profile or no avatar as not found, so it is not retried through a proxy', async t => {
  t.is(
    (
      await attemptOf(
        async () => ({ statusCode: 404, body: { message: 'User not found' } }),
        'missing'
      )
    ).value,
    NOT_FOUND
  )
  t.is(
    (
      await attemptOf(
        async () => ({ statusCode: 200, body: { id: ID, gravatar_url: '' } }),
        'kikobeats'
      )
    ).value,
    NOT_FOUND
  )
})

test('dockerhub reports a 429 as blocked, so onFetch can retry through a proxy', async t => {
  const outcome = await attemptOf(
    async () => ({ statusCode: 429, body: {} }),
    'docker'
  )

  t.true(outcome.error.blocked)
})
