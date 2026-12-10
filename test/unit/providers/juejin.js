'use strict'

const { default: test } = require('ava')

const {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND
} = require('../helpers/create-api-provider')
const factory = require('../../../src/providers/juejin')

const { getAvatar, getAvatarUrl } = factory

const createJuejin = (got, onFetch) =>
  factory(createApiProviderCtx({ got, onFetch }))

const attemptOf = async (got, input) => {
  let outcome
  const juejin = createJuejin(got, async ({ attempt }) => {
    outcome = await captureAttempt({ attempt })
    return outcome.value
  })
  await juejin(input)
  return outcome
}

const avatarUrl =
  'https://p1-jj.byteimg.com/tos-cn-i-t2oaga2asx/mirror-assets/168e0858b6ccfd57fe5~tplv-t2oaga2asx-image.image'

const emptyProfile = { err_no: 0, data: { user_id: '0', avatar_large: '' } }

const invalidParam = { err_no: 2, err_msg: '参数错误', data: null }

test('.getAvatarUrl builds the user API URL', t => {
  t.is(
    getAvatarUrl('1556564194374926'),
    'https://api.juejin.cn/user_api/v1/user/get?user_id=1556564194374926'
  )
})

test('.getAvatar returns the avatar_large URL', t => {
  const body = { err_no: 0, data: { avatar_large: avatarUrl } }
  t.is(getAvatar({ body, NOT_FOUND }), avatarUrl)
})

test('.getAvatar treats an empty profile as not found', t => {
  t.is(getAvatar({ body: emptyProfile, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats an invalid user id as not found', t => {
  t.is(getAvatar({ body: invalidParam, NOT_FOUND }), NOT_FOUND)
})

test('.getAvatar treats other API errors as empty', t => {
  t.is(
    getAvatar({ body: { err_no: 1, err_msg: 'error' }, NOT_FOUND }),
    undefined
  )
  t.is(getAvatar({ body: undefined, NOT_FOUND }), undefined)
})

test('juejin resolves the avatar from the user API', async t => {
  const juejin = createJuejin(async (url, opts) => {
    t.is(
      url,
      'https://api.juejin.cn/user_api/v1/user/get?user_id=1556564194374926'
    )
    t.is(opts.responseType, 'json')
    t.false(opts.throwHttpErrors)

    return {
      statusCode: 200,
      body: { err_no: 0, data: { avatar_large: avatarUrl } }
    }
  })

  t.is(await juejin('1556564194374926'), avatarUrl)
})

test('juejin returns undefined when the user is missing', async t => {
  const juejin = createJuejin(async () => ({
    statusCode: 200,
    body: emptyProfile
  }))

  t.is(await juejin('1'), undefined)
})

test('juejin reports an unknown or invalid id as not found, so it is not retried through a proxy', async t => {
  t.is(
    (
      await attemptOf(
        async () => ({ statusCode: 200, body: emptyProfile }),
        '1'
      )
    ).value,
    NOT_FOUND
  )
  t.is(
    (
      await attemptOf(
        async () => ({ statusCode: 200, body: invalidParam }),
        'not-an-id'
      )
    ).value,
    NOT_FOUND
  )
})

test('juejin reports a challenge page as blocked, so onFetch can retry through a proxy', async t => {
  const outcome = await attemptOf(async () => {
    const error = new Error('Unexpected token < in JSON')
    error.code = 'ERR_BODY_PARSE_FAILURE'
    error.response = { statusCode: 200 }
    throw error
  }, '1556564194374926')

  t.true(outcome.error.blocked)
})
