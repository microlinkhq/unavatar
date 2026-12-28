'use strict'

const memoize = require('@keyvhq/memoize')
const { createHash } = require('crypto')
const { stringify } = require('querystring')
const { default: pTimeout } = require('p-timeout')
const isEmail = require('is-email-like')

const httpStatus = require('../util/http-status')

const GITHUB_API_URL = 'https://api.github.com'
const GRAPHQL_URL = `${GITHUB_API_URL}/graphql`
const EMAIL_AVATAR_URL = 'https://avatars.githubusercontent.com/u/e'
const EMAIL_AVATAR_TIMEOUT = 1000
const NO_ACCOUNT_ETAG =
  '"6fc333308ecddc5d9d3c67b9df7f74161551c2cfa5f7229eb1286693ed377401"'
const DIRECT_TIER = 'origin'
const SEARCH_USERS_PER_PAGE = 10
const SEARCH_COMMITS_PER_PAGE = 20
const COMMIT_SEARCH_ACCEPT_HEADER = 'application/vnd.github+json'

const SEARCH_PROFILES_QUERY = `query ($email: String!) {
  search(type: USER, query: $email, first: ${SEARCH_USERS_PER_PAGE}) {
    nodes {
      type: __typename
      ... on User { login email avatar_url: avatarUrl }
      ... on Organization { login email avatar_url: avatarUrl }
    }
  }
}`

const normalizeValue = value =>
  typeof value === 'string' ? value.trim().toLowerCase() : ''
const getUniqueLogins = candidates => [
  ...new Set(candidates.map(({ login }) => login).filter(Boolean))
]

const isResolvableAccount = (user, accountType) =>
  user?.type === accountType &&
  typeof user.login === 'string' &&
  typeof user.avatar_url === 'string'

const isResolvablePerson = user => isResolvableAccount(user, 'User')
const isResolvableOrganization = user =>
  isResolvableAccount(user, 'Organization')

const pickLinkedUser = item => {
  if (isResolvablePerson(item.author)) return item.author
  if (isResolvablePerson(item.committer)) return item.committer
}

const getAvatarUrl = ({ constants, input }) =>
  `https://github.com/${input}.png?${stringify({
    size: constants.AVATAR_SIZE
  })}`

const getSearchUsersUrl = email =>
  `${GITHUB_API_URL}/search/users?q=${encodeURIComponent(
    email
  )}&per_page=${SEARCH_USERS_PER_PAGE}`

const getSearchCommitsUrl = email =>
  `${GITHUB_API_URL}/search/commits?q=${encodeURIComponent(
    `author-email:${email}`
  )}&per_page=${SEARCH_COMMITS_PER_PAGE}`

const getUserUrl = login =>
  `${GITHUB_API_URL}/users/${encodeURIComponent(login)}`

const getEmailAvatarUrl = email => `${EMAIL_AVATAR_URL}?${stringify({ email })}`

const isOk = statusCode => statusCode < httpStatus.BAD_REQUEST
const isRefusal = ({ blocked, statusCode }) =>
  blocked && !(statusCode >= httpStatus.INTERNAL_SERVER_ERROR)

const MISSING_PROFILE = null

const createGetUser = githubSearchCache =>
  memoize(
    async (login, request) => {
      const { statusCode, body } = await request(getUserUrl(login))
      if (httpStatus.isMissing(statusCode)) return MISSING_PROFILE
      return isOk(statusCode) ? body : undefined
    },
    githubSearchCache,
    {
      key: login => `user:${normalizeValue(login)}`,
      pendingGroup: (login, request) => request.tier
    }
  )

const MISSING_EMAIL_CACHE_TIMEOUT = 100

const withinCacheTimeout = operation =>
  pTimeout(operation, {
    milliseconds: MISSING_EMAIL_CACHE_TIMEOUT,
    fallback: () => undefined
  })

const createMissingEmails = githubSearchCache => {
  const toKey = email =>
    `missing-email:${createHash('sha256').update(email).digest('hex')}`

  return {
    has: async email =>
      (await withinCacheTimeout(
        githubSearchCache.get(toKey(email)).catch(() => undefined)
      )) === true,
    add: email => withinCacheTimeout(githubSearchCache.set(toKey(email), true))
  }
}

const findProfiles = async ({ email, getUser, searchUsersByEmail }) => {
  // `searchUsersByEmail` returns lightweight candidate accounts (search items),
  // so we use each login to fetch full profiles.
  const candidates = await searchUsersByEmail(email)

  const candidateLogins = getUniqueLogins(candidates)

  // Candidate items don't include the public email field, so we hydrate each
  // login in parallel with /users/:login to validate exact matches.
  return Promise.all(candidateLogins.map(login => getUser(login)))
}

const findExactPublicProfileMatches = async ({
  email,
  getUser,
  searchUsersByEmail,
  searchProfilesByEmail
}) => {
  const profiles =
    (await searchProfilesByEmail?.(email)) ??
    (await findProfiles({ email, getUser, searchUsersByEmail }))

  let userAvatarUrl
  let organizationAvatarUrl

  for (const profile of profiles) {
    if (normalizeValue(profile?.email) !== email) continue

    // Keep first exact match per account type. Caller prioritizes user avatar
    // and only falls back to organization when no user signal is found.
    if (!userAvatarUrl && isResolvablePerson(profile)) {
      userAvatarUrl = profile.avatar_url
    }

    if (!organizationAvatarUrl && isResolvableOrganization(profile)) {
      organizationAvatarUrl = profile.avatar_url
    }

    if (userAvatarUrl && organizationAvatarUrl) break
  }

  return { userAvatarUrl, organizationAvatarUrl }
}

const findCommitConsensusMatch = async ({ email, searchCommitsByEmail }) => {
  const commits = await searchCommitsByEmail(email)
  if (commits.length === 0) return

  const counts = new Map()

  for (const item of commits) {
    // Commit search can reference org/bot identities; pickLinkedUser enforces
    // that only real user identities are considered in this fallback.
    const linkedUser = pickLinkedUser(item)
    if (!linkedUser) continue

    const entry = counts.get(linkedUser.login) ?? {
      avatarUrl: linkedUser.avatar_url,
      count: 0
    }

    entry.count += 1
    counts.set(linkedUser.login, entry)
  }
  if (counts.size === 0) return

  let winner
  for (const entry of counts.values()) {
    if (!winner || entry.count > winner.count) winner = entry
  }

  // Return the dominant user across matched commits.
  return winner?.avatarUrl
}

const createEmailLookup = ({ request, getCachedUser }) => {
  let isConclusive = true
  let hasSeenPublicEmails = false
  let hasMissedSearch = false

  const fetchSearchItems = async (url, options) => {
    const { statusCode, body } = await request(url, options)
    if (httpStatus.isMissing(statusCode)) {
      hasMissedSearch = true
      return []
    }
    const items = body?.items
    if (isOk(statusCode) && Array.isArray(items)) {
      if (body.incomplete_results === true) isConclusive = false
      return items
    }
    isConclusive = false
    return []
  }

  const searchProfilesByEmail = async email => {
    const { statusCode, body } = await request(GRAPHQL_URL, {
      method: 'POST',
      json: { query: SEARCH_PROFILES_QUERY, variables: { email } }
    }).catch(error => {
      if (isRefusal(error)) throw error
      return {}
    })
    const profiles = body?.data?.search?.nodes
    if (!isOk(statusCode) || body?.errors || !profiles?.every(Boolean)) return
    hasSeenPublicEmails = true
    return profiles
  }

  // An organization can show an email that has no account here, so this only
  // rules out the people a commit search would find.
  const hasNoPersonalAccount = async email => {
    if (request.tier !== DIRECT_TIER) return false
    const { statusCode, headers } = await request(
      getEmailAvatarUrl(email),
      {
        method: 'HEAD',
        timeout: { request: EMAIL_AVATAR_TIMEOUT },
        https: { rejectUnauthorized: true }
      },
      { skipTierGotOpts: true }
    ).catch(() => ({}))
    return statusCode === httpStatus.OK && headers?.etag === NO_ACCOUNT_ETAG
  }

  const searchCommitsByEmail = async email => {
    if (await hasNoPersonalAccount(email)) return []
    return fetchSearchItems(getSearchCommitsUrl(email), {
      headers: { accept: COMMIT_SEARCH_ACCEPT_HEADER }
    })
  }

  return {
    ...(request.isAuthenticated && { searchProfilesByEmail }),
    searchUsersByEmail: email => fetchSearchItems(getSearchUsersUrl(email)),
    searchCommitsByEmail,
    getUser: async login => {
      const profile = await getCachedUser(login, request)
      if (profile === undefined) isConclusive = false
      return profile
    },
    isConclusive: () => isConclusive,
    canRememberMiss: () => hasSeenPublicEmails && !hasMissedSearch
  }
}

const factory = ({
  constants,
  createApiProvider,
  githubSearchCache,
  NOT_FOUND
}) => {
  const getCachedUser = createGetUser(githubSearchCache)
  const missingEmails = createMissingEmails(githubSearchCache)

  const emailProvider = createApiProvider({
    name: 'github',
    url: input => getSearchUsersUrl(normalizeValue(input)),
    resolve: async ({ input, request }) => {
      const email = normalizeValue(input)
      if (await missingEmails.has(email)) return NOT_FOUND

      const {
        getUser,
        searchUsersByEmail,
        searchProfilesByEmail,
        searchCommitsByEmail,
        isConclusive,
        canRememberMiss
      } = createEmailLookup({ request, getCachedUser })

      // Strategy: exact public user email -> user commit consensus ->
      // exact organization email.
      const { userAvatarUrl, organizationAvatarUrl } =
        await findExactPublicProfileMatches({
          email,
          getUser,
          searchUsersByEmail,
          searchProfilesByEmail
        })

      if (userAvatarUrl) return userAvatarUrl

      const userCommitMatch = await findCommitConsensusMatch({
        email,
        searchCommitsByEmail
      })
      if (userCommitMatch) return userCommitMatch
      if (organizationAvatarUrl) return organizationAvatarUrl

      if (!isConclusive()) return undefined
      if (canRememberMiss()) await missingEmails.add(email)
      return NOT_FOUND
    }
  })

  return async function github (input, context) {
    if (!isEmail(input)) return getAvatarUrl({ constants, input })
    return emailProvider(input, context)
  }
}

factory.getAvatarUrl = getAvatarUrl
factory.findExactPublicProfileMatches = findExactPublicProfileMatches
factory.findCommitConsensusMatch = findCommitConsensusMatch

module.exports = factory
