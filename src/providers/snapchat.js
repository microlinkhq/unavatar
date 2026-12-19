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

const readQuotedValue = (html, start) => {
  let raw = ''
  for (let i = start; i < html.length; i++) {
    const ch = html[i]
    if (ch === '\\' && html[i + 1] === '"') return raw
    if (ch === '"') return raw
    if (ch === '\\') {
      raw += ch + (html[i + 1] ?? '')
      i++
      continue
    }
    raw += ch
  }
  return undefined
}

const readProfilePictureUrl = html => {
  let from = 0
  while (from < html.length) {
    const at = html.indexOf(PROFILE_PICTURE_KEY, from)
    if (at === -1) return undefined
    let i = at + PROFILE_PICTURE_KEY.length
    if (html[i] === '\\') i++
    if (html[i] !== '"') {
      from = at + PROFILE_PICTURE_KEY.length
      continue
    }
    i++
    if (html[i] !== ':') {
      from = at + PROFILE_PICTURE_KEY.length
      continue
    }
    i++
    if (html[i] === '\\') i++
    if (html[i] !== '"') {
      from = at + PROFILE_PICTURE_KEY.length
      continue
    }
    const raw = readQuotedValue(html, i + 1)
    const url = raw === undefined ? undefined : decodeJsonString(raw)
    if (typeof url === 'string' && url.startsWith('https:')) return url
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
