'use strict'

const API_URL = 'https://api.juejin.cn/user_api/v1/user/get'

const SUCCESS_ERR_NO = 0
const INVALID_PARAM_ERR_NO = 2

const getAvatarUrl = input => `${API_URL}?user_id=${encodeURIComponent(input)}`

// Unknown ids still respond `err_no: 0`, but with an empty profile.
const getAvatar = ({ body, NOT_FOUND }) => {
  if (body?.err_no === INVALID_PARAM_ERR_NO) return NOT_FOUND
  if (body?.err_no !== SUCCESS_ERR_NO) return undefined
  return body.data?.avatar_large || NOT_FOUND
}

const factory = ({ createApiProvider, NOT_FOUND }) =>
  createApiProvider({
    name: 'juejin',
    url: getAvatarUrl,
    getter: ({ body }) => getAvatar({ body, NOT_FOUND })
  })

factory.getAvatarUrl = getAvatarUrl
factory.getAvatar = getAvatar

module.exports = factory
