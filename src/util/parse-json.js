'use strict'

const BYTE_ORDER_MARK = /^\uFEFF/

const parseJsonStrict = text => JSON.parse(text.replace(BYTE_ORDER_MARK, ''))

const parseJson = text => {
  try {
    return parseJsonStrict(text)
  } catch {}
}

module.exports = parseJson
module.exports.strict = parseJsonStrict
