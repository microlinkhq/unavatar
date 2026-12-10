'use strict'

const { default: test } = require('ava')

const parseJson = require('../../../src/util/parse-json')

const BOM = '\uFEFF'

test('parses JSON text', t => {
  t.deepEqual(parseJson('{"id":1}'), { id: 1 })
  t.is(parseJson('null'), null)
})

test('parses JSON text that starts with a byte-order mark, as fetch does', t => {
  t.deepEqual(parseJson(`${BOM}{"id":1}`), { id: 1 })
  t.deepEqual(parseJson.strict(`${BOM}[1]`), [1])
})

test('returns undefined for text that is not JSON', t => {
  t.is(parseJson('<html></html>'), undefined)
  t.is(parseJson(''), undefined)
  t.is(parseJson(BOM), undefined)
})

test('.strict throws for text that is not JSON, so got reports a parse failure', t => {
  t.throws(() => parseJson.strict('<html></html>'), { instanceOf: SyntaxError })
})
