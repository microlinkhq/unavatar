'use strict'

const { default: test } = require('ava')
const { default: CacheableLookup } = require('cacheable-lookup')

const createIsReservedIp = require('../../../src/util/is-reserved-ip')

const isReservedIp = createIsReservedIp({
  cacheableLookup: new CacheableLookup()
})

test('returns true for IPv4 loopback', async t => {
  t.true(await isReservedIp('127.0.0.1'))
})

test('returns true for IPv4 private ranges', async t => {
  t.true(await isReservedIp('10.0.0.1'))
  t.true(await isReservedIp('192.168.1.1'))
  t.true(await isReservedIp('172.16.0.1'))
})

test('returns true for link-local / metadata endpoint', async t => {
  t.true(await isReservedIp('169.254.169.254'))
})

test('returns true for unspecified address', async t => {
  t.true(await isReservedIp('0.0.0.0'))
})

test('returns true for localhost (resolves to loopback)', async t => {
  t.true(await isReservedIp('localhost'))
})

test('returns true for IPv6 loopback', async t => {
  t.true(await isReservedIp('[::1]'))
})

test('returns true for IPv4-mapped IPv6 loopback', async t => {
  t.true(await isReservedIp('[::ffff:127.0.0.1]'))
})

test('returns true for IPv6 unique local (ULA)', async t => {
  t.true(await isReservedIp('[fd00::1]'))
})

test('returns true for IPv6 link-local', async t => {
  t.true(await isReservedIp('[fe80::1]'))
})

test('returns true for carrier-grade NAT range (100.64.0.0/10)', async t => {
  t.true(await isReservedIp('100.64.0.1'))
})

test('returns false for public unicast addresses', async t => {
  t.false(await isReservedIp('1.1.1.1'))
  t.false(await isReservedIp('8.8.8.8'))
})

test('returns false for bracketed public IPv6 unicast', async t => {
  t.false(await isReservedIp('[2001:4860:4860::8888]'))
})

test('reads an IPv6 literal with or without brackets', async t => {
  t.true(await isReservedIp('::1'))
  t.true(await isReservedIp('fd00::1'))
  t.true(await isReservedIp('fe80::1'))
  t.false(await isReservedIp('2001:4860:4860::8888'))
})

test('returns true when any resolved address is reserved', async t => {
  const createIsReservedIp = require('../../../src/util/is-reserved-ip')
  const check = createIsReservedIp({
    cacheableLookup: {
      lookupAsync: async (hostname, options = {}) => {
        t.is(hostname, 'evil.test')
        t.true(options.all)
        return [
          { address: '1.1.1.1', family: 4 },
          { address: '169.254.169.254', family: 4 }
        ]
      }
    }
  })

  t.true(await check('evil.test'))
})

test('returns false when every resolved address is public unicast', async t => {
  const createIsReservedIp = require('../../../src/util/is-reserved-ip')
  const check = createIsReservedIp({
    cacheableLookup: {
      lookupAsync: async (hostname, options = {}) => {
        t.is(hostname, 'cdn.example')
        t.true(options.all)
        return [
          { address: '1.1.1.1', family: 4 },
          { address: '8.8.8.8', family: 4 }
        ]
      }
    }
  })

  t.false(await check('cdn.example'))
})

test('.literalAddresses returns IPv4 and IPv6 literals, bracketed or not', t => {
  const { literalAddresses } = createIsReservedIp
  t.deepEqual(literalAddresses('1.1.1.1'), ['1.1.1.1'])
  t.deepEqual(literalAddresses('[::1]'), ['::1'])
  t.deepEqual(literalAddresses('::1'), ['::1'])
  t.is(literalAddresses('example.com'), undefined)
  t.is(literalAddresses('[not-an-ip]'), undefined)
  t.is(literalAddresses(''), undefined)
  t.is(literalAddresses(undefined), undefined)
})

test('.isReservedAddress treats an unparseable address as reserved', t => {
  const { isReservedAddress } = createIsReservedIp
  t.true(isReservedAddress('not-an-ip'))
  t.true(isReservedAddress('10.0.0.1'))
  t.false(isReservedAddress('1.1.1.1'))
})

test('a bare IPv6 literal is checked without a lookup', async t => {
  t.true(await isReservedIp('::1'))
  t.false(await isReservedIp('2001:4860:4860::8888'))
})

test('IPv4-compatible IPv6 addresses are reserved', t => {
  const { isReservedAddress } = createIsReservedIp
  t.true(isReservedAddress('::7f00:1'))
  t.true(isReservedAddress('::a9fe:a9fe'))
  t.false(isReservedAddress('::ffff:1.1.1.1'))
  t.false(isReservedAddress('2606:4700:4700::1111'))
})
