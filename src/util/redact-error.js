'use strict'

const {
  redactError,
  redactBypassedErrors,
  rethrowRedacted
} = require('@kikobeats/got-guard')

module.exports = Object.assign(error => redactError(error), {
  redactBypassedErrors,
  rethrowRedacted
})
