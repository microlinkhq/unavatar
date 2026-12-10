'use strict'

const { getAvatarUrl: getGitHubAvatarUrl } = require('./github')
const httpStatus = require('../util/http-status')
const stringify = require('../util/stringify')

const NPM_REGISTRY_URL = 'https://registry.npmjs.org'
const GITLAB_API_URL = 'https://gitlab.com/api/v4'

const stripAtPrefix = input => input.replace(/^@/, '')

const GITHUB_RE = /github\.com[/:]([^/]+)/
const GITLAB_RE = /gitlab\.com[/:]([^/]+)/

const getRepoUsername = objects => {
  let gitlabFallback

  for (const { package: pkg } of objects) {
    const repo = pkg?.links?.repository
    if (!repo) continue

    const githubMatch = GITHUB_RE.exec(repo)
    if (githubMatch) return { platform: 'github', username: githubMatch[1] }

    if (!gitlabFallback) {
      const gitlabMatch = GITLAB_RE.exec(repo)
      if (gitlabMatch) {
        gitlabFallback = { platform: 'gitlab', username: gitlabMatch[1] }
      }
    }
  }

  return gitlabFallback
}

const getAvatarUrl = input =>
  `${NPM_REGISTRY_URL}/-/v1/search?${stringify({
    text: `maintainer:${stripAtPrefix(input)}`,
    size: 5
  })}`

const getGitLabUserUrl = username =>
  `${GITLAB_API_URL}/users?username=${encodeURIComponent(username)}`

const isOk = statusCode => statusCode < httpStatus.BAD_REQUEST

const factory = ({ constants, createApiProvider, NOT_FOUND }) => {
  const getGitLabAvatarUrl = async ({ request, username }) => {
    const { statusCode, body } = await request(getGitLabUserUrl(username))
    if (httpStatus.isMissing(statusCode)) return NOT_FOUND
    if (!isOk(statusCode) || !Array.isArray(body)) return undefined
    const pic = body[0]?.avatar_url
    return typeof pic === 'string' && pic ? pic : NOT_FOUND
  }

  return createApiProvider({
    name: 'npm',
    url: getAvatarUrl,
    resolve: async ({ input, providerUrl, request }) => {
      const username = stripAtPrefix(input)
      const { statusCode, body } = await request(providerUrl)
      if (httpStatus.isMissing(statusCode)) return NOT_FOUND
      if (!isOk(statusCode) || !Array.isArray(body?.objects)) return undefined

      const objects = body.objects.filter(
        o => o.package?.publisher?.username === username
      )

      const match = getRepoUsername(objects)
      if (!match) return NOT_FOUND

      if (match.platform === 'github') {
        return getGitHubAvatarUrl({ constants, input: match.username })
      }

      return getGitLabAvatarUrl({ request, username: match.username })
    }
  })
}

module.exports = factory
