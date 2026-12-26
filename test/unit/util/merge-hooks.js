'use strict'

const { default: test } = require('ava')

const mergeHooks = require('../../../src/util/merge-hooks')

const guard = () => {}
const caller = () => {}

test('a hook handed back by the caller runs once, after the ones it extends', t => {
  t.deepEqual(
    mergeHooks(
      { beforeRequest: [guard], beforeError: [guard] },
      { beforeRequest: [guard, caller], afterResponse: [caller] }
    ),
    {
      beforeRequest: [guard, caller],
      beforeError: [guard],
      afterResponse: [caller]
    }
  )
})
