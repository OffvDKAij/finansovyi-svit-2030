import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatMoney } from '../src/lib/format.ts'

test('money amounts use whole currency units by default', () => {
  assert.equal(formatMoney(1234.56, 'USD').replace(/\s/g, ' '), '1 235 $')
  assert.equal(formatMoney(-999.99, 'UAH').replace(/\s/g, ' '), '-1 000 ₴')
})

test('precise money formatting is available for transfer fees and proceeds', () => {
  assert.equal(formatMoney(1.256, 'USD', 2), '1,26 $')
})
