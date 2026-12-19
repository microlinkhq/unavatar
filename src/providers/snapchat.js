'use strict'

const PROFILE_PICTURE_URL = /profilePictureUrl\\?":\\?"(https:[^"\\]+)/

const getAvatarUrl = input =>
  `https://www.snapchat.com/${input.startsWith('@') ? input : `@${input}`}`

const getAvatar = ($, getOgImage) => {
  const html = $.root().html() || ''
  const profilePictureUrl = html.match(PROFILE_PICTURE_URL)?.[1]
  if (profilePictureUrl) return profilePictureUrl

  const image = $('img[alt*="profile picture"]').attr('src')
  if (image) return image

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
