'use strict'

const { default: test } = require('ava')

const { AVATAR_SIZE } = require('../../../src/constant')
const { createApiProviderCtx } = require('../helpers/create-api-provider')

const {
  getAvatarUrl: duckduckgoUrl
} = require('../../../src/providers/duckduckgo')
const github = require('../../../src/providers/github')(
  createApiProviderCtx({ constants: { AVATAR_SIZE }, got: async () => {} })
)
const google = require('../../../src/providers/google')({})
const gravatar = require('../../../src/providers/gravatar')({
  constants: { AVATAR_SIZE }
})
const revolut = require('../../../src/providers/revolut')({})

test('duckduckgo builds favicon URL', t => {
  t.is(
    duckduckgoUrl('microlink.io'),
    'https://icons.duckduckgo.com/ip3/microlink.io.ico'
  )
})

test('github appends configured avatar size', async t => {
  const url = await github('kikobeats')
  t.is(url, `https://github.com/kikobeats.png?size=${AVATAR_SIZE}`)
})

test('github uses username logic for non-email input', async t => {
  const url = await github('octocat')
  t.is(url, `https://github.com/octocat.png?size=${AVATAR_SIZE}`)
})

test('google builds favicon URL with fixed size', t => {
  t.is(
    google('unavatar.io'),
    'https://www.google.com/s2/favicons?domain_url=unavatar.io&sz=128'
  )
})

test('revolut builds web-profile picture URL', t => {
  t.is(revolut('midudev'), 'https://revolut.me/api/web-profile/midudev/picture')
})

test('gravatar normalizes email and hashes it', t => {
  const url = gravatar('  SindreSorhus@gmail.com ')
  t.true(url.startsWith('https://gravatar.com/avatar/'))
  t.true(url.includes(`size=${AVATAR_SIZE}`))
  t.true(url.includes('d=404'))
  t.true(
    url.includes(
      '295dee0d3dbb93aac67e72ae4af40f728f050e5fd18417ad60d1ed19186ae03b'
    )
  )
})
