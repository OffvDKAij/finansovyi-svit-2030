import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  MACRO,
  PORTFOLIO_PROFILES,
  STRESS_ASSUMPTIONS,
  simulate,
  simulateStressTest,
} from '../src/lib/finance.ts'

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

test('digital environment isolates the effect of higher digital fees', () => {
  const params = {
    principal: 10000,
    monthly: 500,
    months: 24,
    currency: 'UAH' as const,
  }
  const base = simulate({ ...params, macro: MACRO.base })
  const digital = simulate({ ...params, macro: MACRO.digital })
  const baseCash = base.tracks.find((track) => track.id === 'cash')
  const digitalCash = digital.tracks.find((track) => track.id === 'cash')
  const baseStable = base.tracks.find((track) => track.id === 'stable')
  const digitalStable = digital.tracks.find((track) => track.id === 'stable')

  assert.ok(baseCash && digitalCash && baseStable && digitalStable)
  assert.equal(digitalCash.real, baseCash.real)
  assert.ok(digitalStable.real < baseStable.real)
})

test('stress factors pause six deposits and compare final portfolio values in real prices', () => {
  const params = {
    principal: 10000,
    monthly: 500,
    months: 24,
    currency: 'UAH' as const,
    macro: MACRO.base,
  }
  const result = simulateStressTest(params, {
    inflationShock: true,
    contributionPause: true,
    digitalFees: true,
  })
  const baseline = simulate(params)
  const basePortfolio = baseline.tracks.find((track) => track.id === 'portfolio')
  const stressPortfolio = result.stressed.tracks.find((track) => track.id === 'portfolio')
  const months = params.months
  const inflationShockStart =
    Math.floor((months - STRESS_ASSUMPTIONS.inflationShockMonths) / 2) + 1
  const inflationShockEnd =
    inflationShockStart + STRESS_ASSUMPTIONS.inflationShockMonths - 1
  const contributionPauseStart = Math.max(1, Math.floor(months / 2) - 2)
  const contributionPauseEnd =
    contributionPauseStart + STRESS_ASSUMPTIONS.contributionPauseMonths - 1
  let deflator = 1
  let expectedRealContributions = params.principal
  for (let month = 1; month <= months; month++) {
    const inflationIsElevated = month >= inflationShockStart && month <= inflationShockEnd
    const annualInflation =
      MACRO.base.uahInflation +
      (inflationIsElevated ? STRESS_ASSUMPTIONS.inflationShockAnnualIncrease : 0)
    deflator *= (1 + annualInflation) ** (1 / 12)
    const contributionPaused =
      month >= contributionPauseStart && month <= contributionPauseEnd
    if (!contributionPaused) expectedRealContributions += params.monthly / deflator
  }

  assert.deepEqual(result.base, baseline)
  assert.ok(basePortfolio && stressPortfolio)
  assert.equal(result.stressed.paidIn, params.principal + params.monthly * 18)
  assert.ok(Math.abs(stressPortfolio.paidInReal - expectedRealContributions) < 1e-8)
  assert.ok(result.difference < 0)
  assert.ok(Math.abs(result.difference - (stressPortfolio.real - basePortfolio.real)) < 1e-8)
  assert.ok(
    Math.abs(result.differencePct - (result.difference / basePortfolio.real) * 100) < 1e-8,
  )
})

test('disabling all stress factors returns identical base and comparison results', () => {
  const result = simulateStressTest(
    {
      principal: 20000,
      monthly: 1000,
      months: 36,
      currency: 'USD',
      macro: MACRO.base,
    },
    {
      inflationShock: false,
      contributionPause: false,
      digitalFees: false,
    },
  )

  assert.deepEqual(result.stressed, result.base)
  assert.equal(result.difference, 0)
  assert.equal(result.differencePct, 0)
})

test('one-year USD profiles show transparent, weighted differences without contributions', () => {
  const profiles = Object.values(PORTFOLIO_PROFILES).map(({ weights }) =>
    simulate({
      principal: 1000,
      monthly: 0,
      months: 12,
      currency: 'USD',
      macro: MACRO.base,
      weights,
    }).tracks.find((track) => track.id === 'portfolio')!.real,
  )

  assert.ok(profiles[0] < profiles[1])
  assert.ok(profiles[1] < profiles[2])
  assert.ok(profiles[2] - profiles[0] >= 7)
  assert.ok(profiles[2] - profiles[0] <= 15)
})

test('depeg impact on a portfolio follows the selected stable-layer weight', () => {
  const outcomes = Object.values(PORTFOLIO_PROFILES).map(({ weights }) => {
    const baseline = simulate({
      principal: 1000,
      monthly: 0,
      months: 12,
      currency: 'USD',
      macro: { ...MACRO.base, depegShock: 0 },
      weights,
    }).tracks.find((track) => track.id === 'portfolio')!.nominal
    const shocked = simulate({
      principal: 1000,
      monthly: 0,
      months: 12,
      currency: 'USD',
      macro: MACRO.base,
      weights,
    }).tracks.find((track) => track.id === 'portfolio')!.nominal
    return baseline - shocked
  })

  assert.ok(outcomes[0] < outcomes[1])
  assert.ok(outcomes[1] < outcomes[2])
})
