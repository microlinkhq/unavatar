'use strict'

const BYTE_ORDER_MARK = /^\uFEFF/

const parseJsonStrict = text => JSON.parse(text.replace(BYTE_ORDER_MARK, ''))

const parseJson = text => {
  try {
    return parseJsonStrict(text)
  } catch {}
}

const JSON_MEDIA_TYPE = /\bjson\b/i

const isJsonContent = headers =>
  JSON_MEDIA_TYPE.test(headers?.['content-type'] ?? '')

module.exports = parseJson
module.exports.strict = parseJsonStrict
module.exports.isJsonContent = isJsonContent
