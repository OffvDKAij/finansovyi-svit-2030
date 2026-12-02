import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MACRO, simulate } from '../src/lib/finance.ts'

test('real contributions and profit use the same base-period prices', () => {
  const macro = { ...MACRO.calm, uahInflation: 0.12, cashRate: 0, depegShock: 0 }
  const result = simulate({
    principal: 1000,
    monthly: 100,
    months: 12,
    currency: 'UAH',
    macro,
  })

  const expectedRealPaidIn =
    1000 +
    Array.from({ length: 12 }, (_, index) => 100 / (1 + macro.uahInflation) ** ((index + 1) / 12))
      .reduce((total, contribution) => total + contribution, 0)
  const cash = result.tracks.find((track) => track.id === 'cash')
  const finalPoint = result.series[result.series.length - 1]

  assert.ok(cash)
  assert.ok(finalPoint)
  assert.ok(Math.abs(finalPoint.paidInReal - expectedRealPaidIn) < 1e-8)
  assert.equal(finalPoint.paidIn, 2200)
  assert.ok(Math.abs(cash.paidInReal - expectedRealPaidIn) < 1e-8)
  assert.ok(Math.abs(cash.realProfit - (cash.real - expectedRealPaidIn)) < 1e-8)
})

test('real contributed capital equals the initial amount when there are no monthly deposits', () => {
  const result = simulate({
    principal: 5000,
    monthly: 0,
    months: 24,
    currency: 'USD',
    macro: MACRO.base,
  })

  assert.ok(result.tracks.every((track) => track.paidInReal === 5000))
  assert.ok(result.series.every((point) => point.paidInReal === 5000))
})
