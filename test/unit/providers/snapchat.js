'use strict'

const cheerio = require('cheerio')
const { default: test } = require('ava')

const getOgImage = require('../../../src/util/get-og-image')

const { getAvatarUrl } = require('../../../src/providers/snapchat')

const AVATAR_URL =
  'https://cf-st.sc-cdn.net/aps/bolt/aHR0cHM6Ly9jZi1zdC5zYy1jZG4ubmV0L2QvOFJxdnI2enptU2F2OFQ1bzdod09RP2JvPUVna3lBUVJJQWxBWllBRSUzRCZ1Yz0yNQ._RS0,90_FMjpeg'

const PREVIEW_URL =
  'https://www.snapchat.com/@teddysdaytoday/preview/facebook.jpg'

const loadSnapchat = () => {
  const createHtmlProvider = opts => opts
  return require('../../../src/providers/snapchat')({
    createHtmlProvider,
    getOgImage
  })
}

test('.getAvatarUrl prepends @ when missing', t => {
  t.is(
    getAvatarUrl('teddysdaytoday'),
    'https://www.snapchat.com/@teddysdaytoday'
  )
})

test('.getAvatarUrl keeps existing @ prefix', t => {
  t.is(
    getAvatarUrl('@teddysdaytoday'),
    'https://www.snapchat.com/@teddysdaytoday'
  )
})

test('.getter prefers profilePictureUrl over the share preview og:image', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>self.__next_f.push([1,"{\\"profilePictureUrl\\":\\"${AVATAR_URL}\\"}"])</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL)
})

test('.getter reads the profile picture img when profilePictureUrl is absent', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <img alt="Ed Sheeran's profile picture" src="${AVATAR_URL}" />
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL)
})

test('.getter extracts og:image from snapchat html markup', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="https://us-east1-aws.api.snapchat.com/web-capture/www.snapchat.com/@teddysdaytoday/preview/square.jpeg?xp_id=1" />
      </head>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(
    loadSnapchat().getter($),
    'https://us-east1-aws.api.snapchat.com/web-capture/www.snapchat.com/@teddysdaytoday/preview/square.jpeg?xp_id=1'
  )
})
