'use strict'

const cheerio = require('cheerio')
const { default: test } = require('ava')

const getOgImage = require('../../../src/util/get-og-image')

const { getAvatarUrl } = require('../../../src/providers/snapchat')

const AVATAR_URL =
  'https://cf-st.sc-cdn.net/aps/bolt/aHR0cHM6Ly9jZi1zdC5zYy1jZG4ubmV0L2QvOFJxdnI2enptU2F2OFQ1bzdod09RP2JvPUVna3lBUVJJQWxBWllBRSUzRCZ1Yz0yNQ._RS0,90_FMjpeg'

const AVATAR_URL_LARGE =
  'https://cf-st.sc-cdn.net/aps/bolt/aHR0cHM6Ly9jZi1zdC5zYy1jZG4ubmV0L2QvOFJxdnI2enptU2F2OFQ1bzdod09RP2JvPUVna3lBUVJJQWxBWllBRSUzRCZ1Yz0yNQ._RS0,640_FMjpeg'

const RELATED_URL =
  'https://cf-st.sc-cdn.net/aps/bolt/aHR0cHM6Ly9jZi1zdC5zYy1jZG4ubmV0L2QvZ2VodmZlcTk3ekN1QXZNTk81U2FEP2JvPUVna3lBUVJJQWxBWllBRSUzRCZ1Yz0yNQ._RS0,640_FMjpeg'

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
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads an unescaped profilePictureUrl', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl":"${AVATAR_URL}"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter prefers profilePictureUrl over the profile header image', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>self.__next_f.push([1,"{\\"profilePictureUrl\\":\\"${AVATAR_URL}\\"}"])</script>
        <header data-testid="profile-header">
          <img alt="Ed Sheeran's profile picture" src="${RELATED_URL}" />
        </header>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads the profile header image when profilePictureUrl is absent', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <header data-testid="profile-header">
          <img alt="Foto de perfil de Ed Sheeran" src="${AVATAR_URL}" />
        </header>
        <img alt="MILEY profile picture" src="${RELATED_URL}" />
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads a profilePicture srcset when profilePictureUrl is absent', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <div data-testid="profilePicture">
          <img alt="Foto de perfil" srcset="${AVATAR_URL}" />
        </div>
        <div data-testid="profilePicture">
          <img alt="Foto de perfil" srcset="${RELATED_URL}" />
        </div>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter prefers the profile header image over a legacy profilePicture', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <header data-testid="profile-header">
          <img alt="Foto de perfil de Ed Sheeran" src="${AVATAR_URL}" />
        </header>
        <div data-testid="profilePicture">
          <img alt="Foto de perfil" srcset="${RELATED_URL}" />
        </div>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads a srcset candidate and ignores its descriptor', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <div data-testid="profilePicture">
          <img alt="Foto de perfil" src="" srcset="${AVATAR_URL} 1x, ${RELATED_URL} 2x" />
        </div>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads a srcset URL that ends with a comma', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <div data-testid="profilePicture">
          <img alt="Foto de perfil" srcset="${AVATAR_URL}," />
        </div>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter strips every trailing comma from a srcset URL', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <div data-testid="profilePicture">
          <img alt="Foto de perfil" srcset="${AVATAR_URL},," />
        </div>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter decodes a unicode escape inside profilePictureUrl', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl":"https://cf-st.sc-cdn.net/avatar.jpg?x=1\\u0026y=2"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), 'https://cf-st.sc-cdn.net/avatar.jpg?x=1&y=2')
})

test('.getter decodes a unicode escape in an escaped profilePictureUrl', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>self.__next_f.push([1,"{\\"profilePictureUrl\\":\\"https://cf-st.sc-cdn.net/avatar.jpg?x=1\\u0026y=2\\"}"])</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), 'https://cf-st.sc-cdn.net/avatar.jpg?x=1&y=2')
})

test('.getter reads profilePictureUrl with tab whitespace', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl"\t:\t"${AVATAR_URL}"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads profilePictureUrl with newline whitespace', t => {
  const html =
    '<html><head><meta property="og:image" content="' +
    PREVIEW_URL +
    '"></head><body><script>{"profilePictureUrl"\n:\n"' +
    AVATAR_URL +
    '"}</script></body></html>'
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads profilePictureUrl with carriage-return whitespace', t => {
  const html =
    '<html><head><meta property="og:image" content="' +
    PREVIEW_URL +
    '"></head><body><script>{"profilePictureUrl"\r:\r"' +
    AVATAR_URL +
    '"}</script></body></html>'
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads an escaped profilePictureUrl with JSON whitespace', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>self.__next_f.push([1,"{\\"profilePictureUrl\\" : \\"${AVATAR_URL}\\"}"])</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads an uppercase https profilePictureUrl', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl":"HTTPS://cf-st.sc-cdn.net/plain.jpg"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), 'HTTPS://cf-st.sc-cdn.net/plain.jpg')
})

test('.getter ignores a profilePictureUrl key without an opening quote', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{xprofilePictureUrl":"${AVATAR_URL}"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), PREVIEW_URL)
})

test('.getter ignores profilePictureUrl without a key quote', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>profilePictureUrlX:"https://cf-st.sc-cdn.net/bad.jpg"</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), PREVIEW_URL)
})

test('.getter ignores profilePictureUrl without a colon', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>profilePictureUrl"X"https://cf-st.sc-cdn.net/bad.jpg"</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), PREVIEW_URL)
})

test('.getter ignores an unterminated profilePictureUrl', t => {
  const html = `<html><head><meta property="og:image" content="${PREVIEW_URL}"></head><body><script>{"profilePictureUrl":"https://cf-st.sc-cdn.net/partial.jpg`
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), PREVIEW_URL)
})

test('.getter ignores a profilePictureUrl with an invalid escape', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl":"https://cf-st.sc-cdn.net/a.jpg\\x"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), PREVIEW_URL)
})

test('.getter keeps an escaped quote inside profilePictureUrl', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl":"https://cf-st.sc-cdn.net/a.jpg?x=1\\"y"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), 'https://cf-st.sc-cdn.net/a.jpg?x=1"y')
})

test('.getter reads profilePictureUrl with space before the colon', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl" : "${AVATAR_URL}"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter reads profilePictureUrl with space after the colon', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl": "${AVATAR_URL}"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter ignores an unquoted profilePictureUrl', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl": https://cf-st.sc-cdn.net/bad.jpg"}</script>
        <header data-testid="profile-header">
          <img alt="Ed Sheeran's profile picture" src="${AVATAR_URL}" />
        </header>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter ignores a profilePictureUrl without a hostname', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl":"https://"}</script>
        <header data-testid="profile-header">
          <img alt="Ed Sheeran's profile picture" src="${AVATAR_URL}" />
        </header>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter ignores an http profilePictureUrl', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl":"http://cf-st.sc-cdn.net/plain.jpg"}</script>
        <header data-testid="profile-header">
          <img alt="Ed Sheeran's profile picture" src="${AVATAR_URL}" />
        </header>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
})

test('.getter keeps a profile picture that is already full size', t => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="${PREVIEW_URL}" />
      </head>
      <body>
        <script>{"profilePictureUrl":"${AVATAR_URL_LARGE}"}</script>
      </body>
    </html>
  `
  const $ = cheerio.load(html)
  t.is(loadSnapchat().getter($), AVATAR_URL_LARGE)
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
