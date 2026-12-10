'use strict'

const { NOT_FOUND } = require('../../../src/util/html-provider')

const createApiProviderCtx = ({ got, onFetch, ...ctx }) => ({
  ...ctx,
  NOT_FOUND,
  createApiProvider: require('../../../src/util/api-provider')({
    got,
    PROXY_TIMEOUT: 8000,
    onFetch
  }).createApiProvider
})

const captureAttempt = async ({ attempt }) => {
  try {
    return { value: await attempt() }
  } catch (error) {
    return { error }
  }
}

const withTextBodies = got => async (url, opts) => {
  const response = await got(url, opts)
  return opts?.responseType === 'text' && typeof response?.body !== 'string'
    ? { ...response, body: JSON.stringify(response.body) }
    : response
}

module.exports = {
  captureAttempt,
  createApiProviderCtx,
  NOT_FOUND,
  withTextBodies
}
