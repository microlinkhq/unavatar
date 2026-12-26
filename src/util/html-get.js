'use strict'

const mergeHooks = require('./merge-hooks')

module.exports = ({ createBrowser, got }) =>
  async function (url, { puppeteerOpts, timeout, gotOpts, ...opts } = {}) {
    const browser = await createBrowser()
    const browserContext = await browser.createContext()

    const promise = require('html-get')(url, {
      prerender: false,
      ...opts,
      getBrowserless: () => browserContext,
      serializeHtml: $ => ({ $ }),
      puppeteerOpts: {
        timeout,
        ...puppeteerOpts
      },
      gotOpts: {
        timeout,
        ...got.gotOpts,
        ...gotOpts,
        hooks: mergeHooks(got.gotOpts?.hooks, gotOpts?.hooks)
      }
    })

    return Promise.resolve(promise).finally(() =>
      browserContext.destroyContext()
    )
  }
