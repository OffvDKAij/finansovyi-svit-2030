export type Currency = 'UAH' | 'USD'
export type MacroId = 'calm' | 'base' | 'stress' | 'digital'
export type TrackId = 'cash' | 'conservative' | 'stable' | 'portfolio'

export type MacroScenario = {
  id: MacroId
  title: string
  hint: string
  /** Річна інфляція гривні (модельне припущення). */
  uahInflation: number
  /** Річна інфляція долара США. */
  usdInflation: number
  /** Номінальна ставка поточного рахунку / готівки. */
  cashRate: number
  /** Номінальна ставка депозиту/ОВДП (консервативний кошик). */
  depositRate: number
  /** Модельна дохідність стейблкоїнів у USD (не обіцянка продукту). */
  stableUsdYield: number
  /** Щорічний «дрейф» комісій і спредів для цифрових інструментів. */
  digitalFeeDrag: number
  /** Модельна премія волатильної частки до консервативного кошика, у частках одиниці. */
  growthExtra: number
  /** Разовий стрес-шок стейблкоїна (депег / операційний збій). */
  depegShock: number
}

export const MACRO: Record<MacroId, MacroScenario> = {
  calm: {
    id: 'calm',
    title: 'Помірна інфляція',
    hint: 'Нижчий тиск цін, умовно стабільні ставки.',
    uahInflation: 0.07,
    usdInflation: 0.022,
    cashRate: 0.01,
    depositRate: 0.12,
    stableUsdYield: 0.03,
    digitalFeeDrag: 0.004,
    growthExtra: 0.06,
    depegShock: 0,
  },
  base: {
    id: 'base',
    title: 'Базовий сценарій',
    hint: 'Умовна середня траєкторія на горизонті 2026–2030.',
    uahInflation: 0.1,
    usdInflation: 0.025,
    cashRate: 0.02,
    depositRate: 0.14,
    stableUsdYield: 0.035,
    digitalFeeDrag: 0.006,
    growthExtra: 0.08,
    depegShock: 0.02,
  },
  stress: {
    id: 'stress',
    title: 'Підвищена інфляція',
    hint: 'Вища втрата купівельної спроможності та разовий стрес-шок.',
    uahInflation: 0.18,
    usdInflation: 0.04,
    cashRate: 0,
    depositRate: 0.11,
    stableUsdYield: 0.015,
    digitalFeeDrag: 0.012,
    growthExtra: -0.03,
    depegShock: 0.08,
  },
  digital: {
    id: 'digital',
    title: 'Цифрове середовище',
    hint: 'Базова інфляція, але вищі комісії цифрових інструментів.',
    uahInflation: 0.1,
    usdInflation: 0.025,
    cashRate: 0.02,
    depositRate: 0.14,
    stableUsdYield: 0.035,
    digitalFeeDrag: 0.03,
    growthExtra: 0.08,
    depegShock: 0.02,
  },
}

export const CURRENCY_LIMITS: Record<
  Currency,
  {
    principal: { min: number; max: number; step: number; quick: number[] }
    monthly: { min: number; max: number; step: number }
  }
> = {
  UAH: {
    principal: { min: 1000, max: 200000, step: 1000, quick: [10000, 25000, 50000, 100000] },
    monthly: { min: 0, max: 20000, step: 500 },
  },
  USD: {
    principal: { min: 100, max: 10000, step: 50, quick: [500, 1000, 2000, 5000] },
    monthly: { min: 0, max: 1000, step: 25 },
  },
}

/** Умовний навчальний курс для конвертації значень повзунків при зміні валюти. */
export const MODEL_FX_UAH_PER_USD = 40

export type PortfolioWeights = {
  conservative: number
  stable: number
  growth: number
}

export const PORTFOLIO_PROFILES: Record<
  'conservative' | 'balanced' | 'dynamic',
  { label: string; weights: PortfolioWeights }
> = {
  conservative: {
    label: 'Обережний',
    weights: { conservative: 0.7, stable: 0.25, growth: 0.05 },
  },
  balanced: {
    label: 'Збалансований',
    weights: { conservative: 0.4, stable: 0.4, growth: 0.2 },
  },
  dynamic: {
    label: 'Динамічний',
    weights: { conservative: 0.2, stable: 0.45, growth: 0.35 },
  },
}

export type PortfolioProfileId = keyof typeof PORTFOLIO_PROFILES

export function clampAndStep(value: number, min: number, max: number, step: number): number {
  const stepped = Math.round(value / step) * step
  return Math.min(max, Math.max(min, stepped))
}

export type SeriesPoint = {
  month: number
  paidIn: number
  paidInReal: number
  cash: number
  conservative: number
  stable: number
  portfolio: number
  cashReal: number
  conservativeReal: number
  stableReal: number
  portfolioReal: number
}

export type TrackResult = {
  id: TrackId
  nominal: number
  real: number
  paidIn: number
  paidInReal: number
  profit: number
  realProfit: number
}

export type SimulationParams = {
  principal: number
  monthly: number
  months: number
  currency: Currency
  macro: MacroScenario
  weights?: PortfolioWeights
}

export type StressFactors = {
  inflationShock: boolean
  contributionPause: boolean
  digitalFees: boolean
}

export type SimulationResult = {
  series: SeriesPoint[]
  tracks: TrackResult[]
  paidIn: number
  shockMonth: number
}

export type StressTestResult = {
  base: SimulationResult
  stressed: SimulationResult
  difference: number
  differencePct: number
}

export const NO_STRESS: StressFactors = {
  inflationShock: false,
  contributionPause: false,
  digitalFees: false,
}

export const STRESS_ASSUMPTIONS = {
  inflationShockAnnualIncrease: 0.08,
  inflationShockMonths: 18,
  contributionPauseMonths: 6,
  digitalFeeIncrease: 0.04,
  digitalYieldReduction: 0.02,
} as const

function monthlyRate(annual: number): number {
  return annual / 12
}

/**
 * Ефективна номінальна ставка стейблкоїнів у вибраній валюті.
 * Для гривні: (1 + usdYield) * (1 + fx) − 1,
 * де fx ≈ інфляція UAH − інфляція USD (спрощена ПКС-модель).
 */
export function stableNominalRate(macro: MacroScenario, currency: Currency): number {
  const fx = macro.uahInflation - macro.usdInflation
  const usdLeg = macro.stableUsdYield - macro.digitalFeeDrag
  if (currency === 'USD') return usdLeg
  return (1 + usdLeg) * (1 + fx) - 1
}

export function conservativeRate(macro: MacroScenario, currency: Currency): number {
  if (currency === 'UAH') return macro.depositRate
  return Math.max(0.02, macro.depositRate - macro.uahInflation + macro.usdInflation)
}

export function cashRate(macro: MacroScenario, currency: Currency): number {
  if (currency === 'UAH') return macro.cashRate
  return 0.005
}

export function growthRate(macro: MacroScenario, currency: Currency): number {
  return conservativeRate(macro, currency) + macro.growthExtra
}

export function portfolioRate(
  macro: MacroScenario,
  currency: Currency,
  weights: PortfolioWeights = PORTFOLIO_PROFILES.balanced.weights,
): number {
  const c = conservativeRate(macro, currency)
  const s = stableNominalRate(macro, currency)
  const g = growthRate(macro, currency)
  return weights.conservative * c + weights.stable * s + weights.growth * g
}

export function inflationRate(macro: MacroScenario, currency: Currency): number {
  return currency === 'UAH' ? macro.uahInflation : macro.usdInflation
}

export function simulate(params: SimulationParams): SimulationResult {
  return simulateWithFactors(params, NO_STRESS)
}

function simulateWithFactors(
  params: SimulationParams,
  factors: StressFactors,
): SimulationResult {
  const { principal, monthly, months, currency, macro, weights } = params
  const stressedMacro = factors.digitalFees
    ? {
        ...macro,
        stableUsdYield: macro.stableUsdYield - STRESS_ASSUMPTIONS.digitalYieldReduction,
        digitalFeeDrag: macro.digitalFeeDrag + STRESS_ASSUMPTIONS.digitalFeeIncrease,
      }
    : macro
  const portfolioWeights = weights ?? PORTFOLIO_PROFILES.balanced.weights
  const rates: Record<TrackId, number> = {
    cash: cashRate(stressedMacro, currency),
    conservative: conservativeRate(stressedMacro, currency),
    stable: stableNominalRate(stressedMacro, currency),
    portfolio: portfolioRate(stressedMacro, currency, portfolioWeights),
  }

  const values: Record<TrackId, number> = {
    cash: principal,
    conservative: principal,
    stable: principal,
    portfolio: principal,
  }

  const inf = inflationRate(stressedMacro, currency)
  const inflationShockDuration = Math.min(months, STRESS_ASSUMPTIONS.inflationShockMonths)
  const inflationShockStart = Math.floor((months - inflationShockDuration) / 2) + 1
  const inflationShockEnd = inflationShockStart + inflationShockDuration - 1
  const contributionPauseStart = Math.max(1, Math.floor(months / 2) - 2)
  const contributionPauseEnd = Math.min(
    months,
    contributionPauseStart + STRESS_ASSUMPTIONS.contributionPauseMonths - 1,
  )

  const series: SeriesPoint[] = [
    {
      month: 0,
      paidIn: principal,
      paidInReal: principal,
      cash: values.cash,
      conservative: values.conservative,
      stable: values.stable,
      portfolio: values.portfolio,
      cashReal: values.cash,
      conservativeReal: values.conservative,
      stableReal: values.stable,
      portfolioReal: values.portfolio,
    },
  ]

  const shockMonth = Math.max(3, Math.round(months * 0.45))
  let paidInReal = principal
  let paidIn = principal
  let deflator = 1

  for (let m = 1; m <= months; m++) {
    const inflationShockActive =
      factors.inflationShock && m >= inflationShockStart && m <= inflationShockEnd
    const annualInflation =
      inf +
      (inflationShockActive ? STRESS_ASSUMPTIONS.inflationShockAnnualIncrease : 0)
    deflator = factors.inflationShock
      ? deflator * (1 + annualInflation) ** (1 / 12)
      : (1 + inf) ** (m / 12)
    const contributionPaused =
      factors.contributionPause &&
      m >= contributionPauseStart &&
      m <= contributionPauseEnd
    const contribution = contributionPaused ? 0 : monthly
    ;(Object.keys(rates) as TrackId[]).forEach((id) => {
      values[id] = values[id] * (1 + monthlyRate(rates[id])) + contribution
      if (m === shockMonth && (id === 'stable' || id === 'portfolio')) {
        const weight = id === 'stable' ? 1 : portfolioWeights.stable
        values[id] *= 1 - stressedMacro.depegShock * weight
      }
    })
    paidIn += contribution
    paidInReal += contribution / deflator
    series.push({
      month: m,
      paidIn,
      paidInReal,
      cash: values.cash,
      conservative: values.conservative,
      stable: values.stable,
      portfolio: values.portfolio,
      cashReal: values.cash / deflator,
      conservativeReal: values.conservative / deflator,
      stableReal: values.stable / deflator,
      portfolioReal: values.portfolio / deflator,
    })
  }

  const tracks: TrackResult[] = (Object.keys(values) as TrackId[]).map((id) => {
    const nominal = values[id]
    const real = nominal / deflator
    return {
      id,
      nominal,
      real,
      paidIn,
      paidInReal,
      profit: nominal - paidIn,
      realProfit: real - paidInReal,
    }
  })

  return { series, tracks, paidIn, shockMonth }
}

export function simulateStressTest(
  params: SimulationParams,
  factors: StressFactors,
): StressTestResult {
  const base = simulate(params)
  const stressed = simulateWithFactors(params, factors)
  const basePortfolio = base.tracks.find((track) => track.id === 'portfolio')
  const stressedPortfolio = stressed.tracks.find((track) => track.id === 'portfolio')
  const difference = (stressedPortfolio?.real ?? 0) - (basePortfolio?.real ?? 0)

  return {
    base,
    stressed,
    difference,
    differencePct: basePortfolio?.real
      ? (difference / basePortfolio.real) * 100
      : 0,
  }
}

export type TransferRail = {
  id: 'swift' | 'card' | 'stable'
  title: string
  speed: string
  feeTotal: number
  netUsd: number
  riskNote: string
}

/** Навчальне порівняння рейок міжнародного переказу (умовні ринкові діапазони). */
export function compareTransferRails(amountUsd: number): TransferRail[] {
  const swiftFixed = 25
  const swiftFxSpread = amountUsd * 0.015
  const swiftFee = Math.min(amountUsd, swiftFixed + swiftFxSpread)

  const cardFee = Math.min(amountUsd, amountUsd * 0.022 + 2)

  const stableNetwork = 1
  const stableSpread = amountUsd * 0.004
  const stableFee = Math.min(amountUsd, stableNetwork + stableSpread)

  return [
    {
      id: 'swift',
      title: 'SWIFT-переказ',
      speed: '1–4 роб. дні',
      feeTotal: swiftFee,
      netUsd: Math.max(0, amountUsd - swiftFee),
      riskNote: 'Фікс + банк-кореспондент + спред курсу',
    },
    {
      id: 'card',
      title: 'Картковий / P2P-сервіс',
      speed: '5–30 хв',
      feeTotal: cardFee,
      netUsd: Math.max(0, amountUsd - cardFee),
      riskNote: 'Залежить від лімітів і курсу конвертації',
    },
    {
      id: 'stable',
      title: 'Цифровий переказ (стейблкоїн)',
      speed: '~1–3 хв',
      feeTotal: stableFee,
      netUsd: Math.max(0, amountUsd - stableFee),
      riskNote: 'Помилка мережі або адреси невідворотна',
    },
  ]
}

export const TRACK_META: Record<
  TrackId,
  { title: string; short: string; color: string }
> = {
  cash: {
    title: 'Готівка / поточний рахунок',
    short: 'Готівка',
    color: '#8F8A80',
  },
  conservative: {
    title: 'Депозит і ОВДП',
    short: 'Консервативно',
    color: '#315F91',
  },
  stable: {
    title: 'Цифрові доларові інструменти',
    short: 'Стейблкоїни',
    color: '#47745B',
  },
  portfolio: {
    title: 'Збалансований модельний портфель',
    short: 'Портфель',
    color: '#A7863D',
  },
}

export function risksFor(input: {
  currency: Currency
  macro: MacroId
  monthly: number
  principal: number
}): string[] {
  const items = [
    'Комісії банку, мережі картки чи блокчейна зменшують фактичну суму. У моделі їх враховано як щорічний «дрейф», а не рекламну ставку.',
    'Стейблкоїн тримає прив’язку до долара лише за наявності резервів і надійного емітента. Депег є рідкісним, але дорогим ризиком.',
    'Кастодіальний ризик: якщо ключі чи рахунок контролює третя сторона, ви залежите від її безпеки й правил.',
    'Диверсифікація важливіша за «найвищу лінію на графіку»: жоден інструмент не є універсальним захистом.',
  ]

  if (input.currency === 'UAH') {
    items.unshift(
      'Гривня на готівці швидко втрачає купівельну спроможність, навіть якщо номінальна сума «не змінюється».',
    )
  } else {
    items.unshift(
      'Доларова сума виглядає стабільніше, але комісії конвертації та інфляція USD усе одно з’їдають реальну цінність.',
    )
  }

  if (input.macro === 'stress') {
    items.push(
      'У стресовому сценарії змодельовано шок депегу й вищі комісії. Це нагадування про ризики, а не прогноз курсу.',
    )
  }

  if (input.monthly === 0 && input.principal > 0) {
    items.push(
      'Без регулярного поповнення результат сильніше залежить від стартової суми та інфляції, а не від «магії дохідності».',
    )
  }

  return items
}