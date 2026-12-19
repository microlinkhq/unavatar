'use strict'

const PROFILE_PICTURE_KEY = 'profilePictureUrl'
const PROFILE_PICTURE_THUMBNAIL = '_RS0,90_'
const PROFILE_PICTURE_SIZE = '_RS0,640_'

const getAvatarUrl = input =>
  `https://www.snapchat.com/${input.startsWith('@') ? input : `@${input}`}`

const toProfilePicture = url =>
  url.replace(PROFILE_PICTURE_THUMBNAIL, PROFILE_PICTURE_SIZE)

const decodeJsonString = raw => {
  try {
    return JSON.parse(`"${raw}"`)
  } catch {
    return undefined
  }
}

const isJsonWhitespace = ch =>
  ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r'

const skipJsonWhitespace = (html, start) => {
  let i = start
  while (i < html.length && isJsonWhitespace(html[i])) i++
  return i
}

const readPlainString = (html, start) => {
  let raw = ''
  for (let i = start + 1; i < html.length; i++) {
    const ch = html[i]
    if (ch === '\\') {
      if (i + 1 >= html.length) return undefined
      raw += ch + html[i + 1]
      i++
      continue
    }
    if (ch === '"') return raw
    raw += ch
  }
  return undefined
}

const readEscapedString = (html, start) => {
  let raw = ''
  for (let i = start + 2; i < html.length; i++) {
    if (html[i] === '\\' && html[i + 1] === '"') return raw
    raw += html[i]
  }
  return undefined
}

const readJsonStringAt = (html, start) => {
  if (html[start] === '"') return readPlainString(html, start)
  if (html[start] === '\\' && html[start + 1] === '"') {
    return readEscapedString(html, start)
  }
  return undefined
}

const isHttpsUrl = value => {
  if (typeof value !== 'string' || !/^https:\/\//i.test(value)) return false
  try {
    return new URL(value).hostname !== ''
  } catch {
    return false
  }
}

const keyQuoteStyle = (html, at) => {
  if (at >= 2 && html[at - 2] === '\\' && html[at - 1] === '"') return 'escaped'
  if (at >= 1 && html[at - 1] === '"') return 'plain'
  return undefined
}

const readProfilePictureUrl = html => {
  let from = 0
  while (from < html.length) {
    const at = html.indexOf(PROFILE_PICTURE_KEY, from)
    if (at === -1) return undefined
    const style = keyQuoteStyle(html, at)
    let i = at + PROFILE_PICTURE_KEY.length
    if (style === 'escaped' && html[i] === '\\' && html[i + 1] === '"') i += 2
    else if (style === 'plain' && html[i] === '"') i++
    else {
      from = at + PROFILE_PICTURE_KEY.length
      continue
    }
    i = skipJsonWhitespace(html, i)
    if (html[i] !== ':') {
      from = at + PROFILE_PICTURE_KEY.length
      continue
    }
    i = skipJsonWhitespace(html, i + 1)
    const url = decodeJsonString(readJsonStringAt(html, i) ?? '')
    if (isHttpsUrl(url)) return url
    from = at + PROFILE_PICTURE_KEY.length
  }
  return undefined
}

const imageUrl = $img => {
  const src = $img.attr('src')
  if (src) return src
  const srcset = $img.attr('srcset')
  if (!srcset) return undefined
  return srcset.trim().split(/\s+/)[0].replace(/,+$/, '')
}

const getAvatar = ($, getOgImage) => {
  const html = $.root().html()
  const profilePictureUrl = readProfilePictureUrl(html)
  if (profilePictureUrl) return toProfilePicture(profilePictureUrl)

  const image =
    imageUrl($('[data-testid="profile-header"] img')) ||
    imageUrl($('[data-testid="profilePicture"] img').first())
  if (image) return toProfilePicture(image)

  return getOgImage($)
}

module.exports = ({ createHtmlProvider, getOgImage }) =>
  createHtmlProvider({
    name: 'snapchat',
    url: getAvatarUrl,
    getter: $ => getAvatar($, getOgImage)
  })

module.exports.getAvatarUrl = getAvatarUrl
module.exports.getAvatar = getAvatar
