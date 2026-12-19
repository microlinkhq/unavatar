'use strict'

const PROFILE_PICTURE_URL = /profilePictureUrl\\?":\\?"(https:[^"\\]+)/
const PROFILE_PICTURE_THUMBNAIL = '_RS0,90_'
const PROFILE_PICTURE_SIZE = '_RS0,640_'

const getAvatarUrl = input =>
  `https://www.snapchat.com/${input.startsWith('@') ? input : `@${input}`}`

const toProfilePicture = url =>
  url.replace(PROFILE_PICTURE_THUMBNAIL, PROFILE_PICTURE_SIZE)

const getAvatar = ($, getOgImage) => {
  const html = $.root().html()
  const profilePictureUrl = html.match(PROFILE_PICTURE_URL)?.[1]
  if (profilePictureUrl) return toProfilePicture(profilePictureUrl)

  const image = $('[data-testid="profile-header"] img').attr('src')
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
