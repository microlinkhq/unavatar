'use strict'

const sinon = require('sinon')
const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/huggingface')

const { getAvatar, getOrganizationOverviewUrl, getUserOverviewUrl } = factory

const createHuggingFace = (got, onFetch) =>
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
  'https://cdn-avatars.huggingface.co/v1/production/uploads/no-auth/user.png'
const organizationAvatarUrl =
  'https://cdn-avatars.huggingface.co/v1/production/uploads/org.png'

const MISSING_USER = {
  statusCode: 404,
  body: { error: 'This user does not exist' }
}
const MISSING_ORGANIZATION = {
  statusCode: 404,
  body: { error: "Sorry, we can't find the page you are looking for." }
}

test('.getUserOverviewUrl builds user API URL', t => {
  t.is(
    getUserOverviewUrl('gyq1999'),
    'https://huggingface.co/api/users/gyq1999/overview'
  )
})

test('.getOrganizationOverviewUrl builds organization API URL', t => {
  t.is(
    getOrganizationOverviewUrl('deepseek-ai'),
    'https://huggingface.co/api/organizations/deepseek-ai/overview'
  )
})

test('.getAvatar reads avatarUrl from an account', t => {
  t.is(
    getAvatar({ body: { _id: '1', avatarUrl: userAvatarUrl }, NOT_FOUND }),
    userAvatarUrl
  )
})

test('.getAvatar treats an account without avatarUrl as not found', t => {
  t.is(getAvatar({ body: { _id: '1' }, NOT_FOUND }), NOT_FOUND)
  t.is(getAvatar({ body: { _id: '1', avatarUrl: '' }, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar leaves a body that is not an account unrecognized', t => {
  for (const body of [undefined, null, {}, '<html></html>']) {
    t.is(getAvatar({ body, NOT_FOUND }), undefined)
  }
})

test('huggingface resolves user avatar URL', async t => {
  const got = sinon.stub().resolves({
    statusCode: 200,
    body: { _id: '68d14919f267642e69c601a6', avatarUrl: userAvatarUrl }
  })

  t.is(await createHuggingFace(got)('gyq1999'), userAvatarUrl)
  t.true(got.calledOnce)
  const [url, opts] = got.firstCall.args
  t.is(url, 'https://huggingface.co/api/users/gyq1999/overview')
  t.is(opts.responseType, 'json')
  t.false(opts.throwHttpErrors)
})

test('huggingface falls back to organization avatar URL', async t => {
  const got = sinon.stub()
  got.onFirstCall().resolves(MISSING_USER)
  got.onSecondCall().resolves({
    statusCode: 200,
    body: { _id: '652faff917096ceb6bf53f3f', avatarUrl: organizationAvatarUrl }
  })

  t.is(await createHuggingFace(got)('deepseek-ai'), organizationAvatarUrl)
  t.true(got.calledTwice)
  t.is(
    got.secondCall.args[0],
    'https://huggingface.co/api/organizations/deepseek-ai/overview'
  )
})

test('huggingface returns undefined when no avatar is available', async t => {
  const got = sinon.stub().resolves({ statusCode: 200, body: {} })

  t.is(await createHuggingFace(got)('missing-avatar'), undefined)
  t.true(got.calledTwice)
})

test('huggingface reports a missing user and organization as not found, so it is not retried through a proxy', async t => {
  const got = sinon.stub()
  got.onFirstCall().resolves(MISSING_USER)
  got.onSecondCall().resolves(MISSING_ORGANIZATION)
  const state = captureOutcome()

  await createHuggingFace(got, state.onFetch)('missing')
  t.is(state.outcome.value, NOT_FOUND)
})

test('huggingface leaves an unrecognized body open to a proxy retry', async t => {
  const got = sinon.stub().resolves({ statusCode: 200, body: {} })
  const state = captureOutcome()

  await createHuggingFace(got, state.onFetch)('missing-avatar')
  t.false(state.outcome.error.blocked)
  t.is(state.outcome.error.code, 'empty_getter_result')
})

test('huggingface reports a 429 on the user lookup as blocked', async t => {
  const got = sinon.stub().resolves({ statusCode: 429, body: {} })
  const state = captureOutcome()

  t.is(await createHuggingFace(got, state.onFetch)('gyq1999'), undefined)
  t.true(state.outcome.error.blocked)
  t.true(got.calledOnce)
})

test('huggingface reports a 403 on the organization lookup as blocked', async t => {
  const got = sinon.stub()
  got.onFirstCall().resolves(MISSING_USER)
  got.onSecondCall().resolves({ statusCode: 403, body: '<html></html>' })
  const state = captureOutcome()

  t.is(await createHuggingFace(got, state.onFetch)('deepseek-ai'), undefined)
  t.true(state.outcome.error.blocked)
})

test('huggingface escalates a user 5xx when no organization matches, instead of reporting not found', async t => {
  const state = captureOutcome()
  const huggingface = createHuggingFace(
    async url =>
      url.includes('/users/')
        ? { statusCode: 503, body: {} }
        : { statusCode: 404, body: { error: 'not found' } },
    state.onFetch
  )

  t.is(await huggingface('julien-c'), undefined)
  t.is(state.outcome.error.code, 'empty_getter_result')
})
