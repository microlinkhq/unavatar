'use strict'

const httpStatus = require('../util/http-status')

const DISCORD_INVITE_HOST_RE =
  /^(?:www\.)?(?:discord\.gg|discord(?:app)?\.com)$/i

const DISCORD_GUILD_ID_RE =
  /^https:\/\/cdn\.discordapp\.com\/splashes\/(\d+)\/[^/?#]+\.[^/?#]+(?:\?[^#]+)?(?:#.*)?$/

const DISCORD_INVITE_URL_BASE = 'https://discord.com/invite/'

const getInviteCode = input => {
  if (typeof input !== 'string') return

  const value = input.trim()
  if (value === '') return

  const hasProtocol = value.includes('://')
  const hasPath = value.includes('/')

  if (!hasProtocol && !hasPath) return value

  const normalizedInput = hasProtocol ? value : `https://${value}`

  let url
  try {
    url = new URL(normalizedInput)
  } catch {
    return
  }

  if (!DISCORD_INVITE_HOST_RE.test(url.hostname)) return

  const [firstSegment, secondSegment] = url.pathname.split('/').filter(Boolean)
  if (!firstSegment) return

  if (url.hostname.includes('discord.gg')) return firstSegment

  if (firstSegment === 'invite' || firstSegment === 'invites') {
    return secondSegment
  }
}

const buildInviteUrl = inviteCode => `${DISCORD_INVITE_URL_BASE}${inviteCode}`

const getInviteUrl = input => {
  const inviteCode = getInviteCode(input)
  return inviteCode ? buildInviteUrl(inviteCode) : undefined
}

const getInviteApiUrl = inviteCode =>
  `https://discord.com/api/v9/invites/${encodeURIComponent(
    inviteCode
  )}?with_counts=true&with_expiration=true`

const getGuildIdFromOgImage = ogImage =>
  ogImage?.match(DISCORD_GUILD_ID_RE)?.[1]

const getAvatarUrl = ({ guildId, ogImage, iconHash }) => {
  const resolvedGuildId = guildId || getGuildIdFromOgImage(ogImage)
  if (!resolvedGuildId || !iconHash) return
  return `https://cdn.discordapp.com/icons/${resolvedGuildId}/${iconHash}.webp`
}

const getAvatar = ({ body, ogImage, NOT_FOUND }) => {
  if (typeof body?.code !== 'string') return undefined
  const guild = body.guild
  if (!guild?.icon) return NOT_FOUND
  return getAvatarUrl({ guildId: guild.id, ogImage, iconHash: guild.icon })
}

module.exports = ({
  createHtmlProvider,
  createApiProvider,
  getOgImage,
  NOT_FOUND
}) => {
  const fromInvite = createHtmlProvider({
    name: 'discord',
    url: buildInviteUrl,
    getter: getOgImage
  })

  const fromInviteApi = createApiProvider({
    name: 'discord',
    url: ({ inviteCode }) => getInviteApiUrl(inviteCode),
    resolve: async ({ input: { ogImage }, providerUrl, request }) => {
      const { body, statusCode } = await request(providerUrl)
      if (httpStatus.isMissing(statusCode)) return NOT_FOUND
      if (statusCode >= httpStatus.BAD_REQUEST) return undefined
      return getAvatar({ body, ogImage, NOT_FOUND })
    }
  })

  return async function discord (input, context) {
    const inviteCode = getInviteCode(input)
    if (!inviteCode) return

    const ogImage = await fromInvite(inviteCode, context)
    if (!ogImage) return

    return fromInviteApi({ inviteCode, ogImage }, context)
  }
}

module.exports.getAvatarUrl = getAvatarUrl
module.exports.getAvatar = getAvatar
module.exports.getGuildIdFromOgImage = getGuildIdFromOgImage
module.exports.getInviteCode = getInviteCode
module.exports.getInviteUrl = getInviteUrl
