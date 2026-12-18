'use strict'

const { test } = require('node:test')
const assert = require('node:assert')
const slowRedact = require('../index')

// A literal key that sits next to '*' used to hide the '*' branch from the
// clone, so those paths redacted the caller's own objects.
test('does not mutate the original when a literal key shadows a wildcard branch', () => {
  const recipients = [{ email: 'real@example.com', name: 'hello' }]
  const obj = { request: { bodyParam: { recipients, context_token: 'ct' } } }
  const redact = slowRedact({
    paths: ['request.bodyParam.context_token', '*.*[*].*.email'],
    censor: '[REDACTED]',
    serialize: false
  })

  const result = redact(obj)

  assert.strictEqual(obj.request.bodyParam.recipients[0].email, 'real@example.com')
  assert.strictEqual(obj.request.bodyParam.context_token, 'ct')
  assert.strictEqual(result.request.bodyParam.recipients[0].email, '[REDACTED]')
  assert.strictEqual(result.request.bodyParam.context_token, '[REDACTED]')
})

test('still redacts the wildcard branch of a key that is also a literal leaf', () => {
  const inner = { email: 'real@example.com' }
  const obj = { a: { b: inner } }
  const redact = slowRedact({ paths: ['a.b', '*.b.email'], serialize: false })

  const result = redact(obj)

  assert.strictEqual(result.a.b, '[REDACTED]')
  assert.strictEqual(inner.email, 'real@example.com')
})

test('merges wildcard branches below the first level', () => {
  const list = [{ email: 'x@example.com' }]
  const obj = { w: { lit: { deep: { list } } } }
  const redact = slowRedact({ paths: ['w.lit.deep.token', 'w.*.deep.list[*].email'], serialize: false })

  const result = redact(obj)

  assert.strictEqual(result.w.lit.deep.list[0].email, '[REDACTED]')
  assert.strictEqual(list[0].email, 'x@example.com')
})