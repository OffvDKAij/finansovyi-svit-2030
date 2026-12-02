import { ArrowRightLeft, Copy, RotateCcw } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SourceLinks } from '../components/SourceLinks'
import { PRESETS, type PresetId } from '../data/presets'
import {
  CURRENCY_LIMITS,
  MACRO,
  MODEL_FX_UAH_PER_USD,
  TRACK_META,
  clampAndStep,
  compareTransferRails,
  NO_STRESS,
  PORTFOLIO_PROFILES,
  risksFor,
  STRESS_ASSUMPTIONS,
  simulateStressTest,
  type Currency,
  type MacroId,
  type PortfolioProfileId,
  type SeriesPoint,
  type StressFactors,
  type TrackId,
} from '../lib/finance'
import { formatMoney, formatMonths, formatPct } from '../lib/format'
import type { View } from '../types'

type ChartMode = 'nominal' | 'real'
type LineKey = TrackId | 'paidIn'
type StressKey = keyof StressFactors

const STRESS_OPTIONS: { id: StressKey; title: string; short: string }[] = [
  {
    id: 'inflationShock',
    title: 'Інфляційний шок',
    short: `Інфляція +${STRESS_ASSUMPTIONS.inflationShockAnnualIncrease * 100} в.п. на строк до ${STRESS_ASSUMPTIONS.inflationShockMonths} міс.`,
  },
  {
    id: 'contributionPause',
    title: `Пауза у внесках на ${STRESS_ASSUMPTIONS.contributionPauseMonths} міс.`,
    short: 'Пропуск до шести внесків у середині строку.',
  },
  {
    id: 'digitalFees',
    title: 'Підвищені цифрові комісії',
    short: `Комісії +${STRESS_ASSUMPTIONS.digitalFeeIncrease * 100} в.п., дохідність −${STRESS_ASSUMPTIONS.digitalYieldReduction * 100} в.п.`,
  },
]

const STRESS_BUFFERS: Record<StressKey, string> = {
  inflationShock: 'Резерв на 3–6 місяців необхідних витрат і перегляд бюджету.',
  contributionPause: 'Гнучкий бюджет і регулярні внески посильного розміру без боргу.',
  digitalFees: 'Порівнюйте повні комісії; зберігайте резерв ліквідності поза цифровим активом.',
}

const STRESS_IMPACTS: Record<StressKey, string> = {
  inflationShock: 'тимчасово підвищує інфляцію посеред горизонту',
  contributionPause: 'пропускає до шести запланованих регулярних внесків у середині строку',
  digitalFees: 'збільшує комісії цифрової частки та зменшує її модельну дохідність',
}

function formatAxisValue(value: number): string {
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs < 1000) return `${Math.round(value)}`
  if (abs < 10000) return `${(value / 1000).toFixed(1).replace('.0', '')}k`
  return `${Math.round(value / 1000)}k`
}

export function Simulator({ onView }: { onView: (view: View) => void }) {
  const initial = PRESETS[0]
  const linked = (() => {
    const queryText = window.location.hash.split('?')[1]
    if (!queryText) return null
    const params = new URLSearchParams(queryText)
    const currencyValue = params.get('c')
    const macroValue = params.get('s')
    const profileValue = params.get('profile')
    const currency = currencyValue === 'USD' || currencyValue === 'UAH' ? currencyValue : initial.currency
    const macro =
      macroValue === 'calm' ||
      macroValue === 'base' ||
      macroValue === 'stress' ||
      macroValue === 'digital'
        ? macroValue
        : initial.macro
    const profile: PortfolioProfileId =
      profileValue === 'conservative' || profileValue === 'balanced' || profileValue === 'dynamic'
        ? profileValue
        : 'balanced'
    const parsedPrincipal = Number(params.get('p'))
    const parsedMonthly = Number(params.get('m'))
    const parsedMonths = Number(params.get('t'))
    const stressSelection = new Set(params.get('st')?.split(',') ?? [])
    const limits = CURRENCY_LIMITS[currency]
    return {
      principal: Number.isFinite(parsedPrincipal) ? clampAndStep(parsedPrincipal, limits.principal.min, limits.principal.max, limits.principal.step) : initial.principal,
      monthly: Number.isFinite(parsedMonthly) ? clampAndStep(parsedMonthly, limits.monthly.min, limits.monthly.max, limits.monthly.step) : initial.monthly,
      months: Number.isFinite(parsedMonths) ? Math.min(48, Math.max(6, Math.round(parsedMonths))) : initial.months,
      currency,
      macro,
      profile,
      stress: {
        inflationShock: stressSelection.has('i'),
        contributionPause: stressSelection.has('p'),
        digitalFees: stressSelection.has('c'),
      },
    }
  })()
  const [presetId, setPresetId] = useState<PresetId | null>(linked ? null : initial.id)
  const [principal, setPrincipal] = useState(linked?.principal ?? initial.principal)
  const [monthly, setMonthly] = useState(linked?.monthly ?? initial.monthly)
  const [months, setMonths] = useState(linked?.months ?? initial.months)
  const [currency, setCurrency] = useState<Currency>(linked?.currency ?? initial.currency)
  const [macroId, setMacroId] = useState<MacroId>(linked?.macro ?? initial.macro)
  const [chartMode, setChartMode] = useState<ChartMode>('nominal')
  const [hiddenLines, setHiddenLines] = useState<Partial<Record<LineKey, boolean>>>({})
  const [transferAmount, setTransferAmount] = useState(1000)
  const [profile, setProfile] = useState<PortfolioProfileId>(linked?.profile ?? 'balanced')
  const [stressFactors, setStressFactors] = useState<StressFactors>(linked?.stress ?? NO_STRESS)
  const [shared, setShared] = useState(false)

  const applyPreset = (id: PresetId) => {
    const preset = PRESETS.find((p) => p.id === id)
    if (!preset) return
    setPresetId(preset.id)
    setPrincipal(preset.principal)
    setMonthly(preset.monthly)
    setMonths(preset.months)
    setCurrency(preset.currency)
    setMacroId(preset.macro)
    if (preset.id === 'transfer') {
      setTransferAmount(preset.principal)
    }
  }

  const resetAll = () => {
    applyPreset(PRESETS[0].id)
    setChartMode('nominal')
    setHiddenLines({})
    setProfile('balanced')
    setStressFactors(NO_STRESS)
  }

  const switchCurrency = (next: Currency) => {
    if (next === currency) return
    const nextLimits = CURRENCY_LIMITS[next]
    const factor = next === 'USD' ? 1 / MODEL_FX_UAH_PER_USD : MODEL_FX_UAH_PER_USD
    setPrincipal((v) =>
      clampAndStep(
        v * factor,
        nextLimits.principal.min,
        nextLimits.principal.max,
        nextLimits.principal.step,
      ),
    )
    setMonthly((v) =>
      clampAndStep(
        v * factor,
        nextLimits.monthly.min,
        nextLimits.monthly.max,
        nextLimits.monthly.step,
      ),
    )
    setCurrency(next)
    setPresetId(null)
  }

  const toggleLine = (key: LineKey) => {
    setHiddenLines((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const limits = CURRENCY_LIMITS[currency]
  const macro = MACRO[macroId]
  const stressTest = useMemo(
    () =>
      simulateStressTest(
        { principal, monthly, months, currency, macro, weights: PORTFOLIO_PROFILES[profile].weights },
        stressFactors,
      ),
    [principal, monthly, months, currency, macro, profile, stressFactors],
  )
  const result = stressTest.base

  const shareScenario = async () => {
    const stressSelection = [
      stressFactors.inflationShock ? 'i' : '',
      stressFactors.contributionPause ? 'p' : '',
      stressFactors.digitalFees ? 'c' : '',
    ].filter(Boolean).join(',')
    const params = new URLSearchParams({
      p: String(principal),
      m: String(monthly),
      t: String(months),
      c: currency,
      s: macroId,
      profile,
      st: stressSelection,
    })
    const url = `${window.location.origin}${window.location.pathname}#simulator?${params.toString()}`
    try {
      await navigator.clipboard.writeText(url)
      setShared(true)
      window.setTimeout(() => setShared(false), 1800)
    } catch {
      window.prompt('Посилання на сценарій', url)
    }
  }

  const chartData = useMemo(
    () =>
      result.series.filter(
        (_, i) => i % Math.max(1, Math.round(months / 16)) === 0 || i === months,
      ),
    [result.series, months],
  )

  const shockChartX = useMemo(() => {
    const exact = chartData.find((p) => p.month === result.shockMonth)
    if (exact) return exact.month
    return chartData.reduce((prev, cur) =>
      Math.abs(cur.month - result.shockMonth) < Math.abs(prev.month - result.shockMonth)
        ? cur
        : prev,
    ).month
  }, [chartData, result.shockMonth])

  const preset = presetId ? PRESETS.find((p) => p.id === presetId) : undefined
  const showTransferCard = presetId === 'transfer' || (currency === 'USD' && monthly === 0)
  const transferRails = useMemo(() => compareTransferRails(transferAmount), [transferAmount])
  const risks = risksFor({ currency, macro: macroId, monthly, principal })

  const bestTrack = useMemo(
    () => result.tracks.reduce((best, cur) => (cur.real > best.real ? cur : best)),
    [result.tracks],
  )
  const cashTrack = result.tracks.find((t) => t.id === 'cash') ?? result.tracks[0]
  const portfolioTrack = result.tracks.find((t) => t.id === 'portfolio') ?? result.tracks[0]
  const stressedPortfolio =
    stressTest.stressed.tracks.find((track) => track.id === 'portfolio') ??
    stressTest.stressed.tracks[0]
  const activeStressFactors = STRESS_OPTIONS.filter(({ id }) => stressFactors[id])
  const cashRealProfit = cashTrack.realProfit
  const portfolioEdge = portfolioTrack.real - cashTrack.real

  const keys: Record<TrackId, keyof SeriesPoint> =
    chartMode === 'nominal'
      ? {
          cash: 'cash',
          conservative: 'conservative',
          stable: 'stable',
          portfolio: 'portfolio',
        }
      : {
          cash: 'cashReal',
          conservative: 'conservativeReal',
          stable: 'stableReal',
          portfolio: 'portfolioReal',
        }

  const rangeBg = (value: number, min: number, max: number) => {
    const pct = max > min ? ((value - min) / (max - min)) * 100 : 0
    return {
      background: `linear-gradient(to right, #315f91 ${pct}%, rgba(143,138,128,0.28) ${pct}%)`,
    }
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] px-4 pt-10 pb-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
            Модель сценаріїв · 2026–2030
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            Купівельна спроможність під різними умовами
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Порівняйте, як умовна сума змінюється в часі. Повзунки працюють локально в
            браузері. Це не прогноз ринку й не порада купувати конкретний актив.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw size={13} />
          Скинути
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => applyPreset(item.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              presetId === item.id
                ? 'bg-indigo-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {item.title}
          </button>
        ))}
        {presetId === null && (
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Власні параметри
          </span>
        )}
      </div>
      {preset && <p className="mt-2 text-xs text-slate-500">{preset.description}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Профіль портфеля</span>
        {(Object.keys(PORTFOLIO_PROFILES) as PortfolioProfileId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setProfile(id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${profile === id ? 'bg-indigo-700 text-white' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}
          >
            {PORTFOLIO_PROFILES[id].label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => void shareScenario()}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Copy size={13} />
          {shared ? 'Посилання скопійовано' : 'Поділитися сценарієм'}
        </button>
      </div>
      <p className="mt-2 max-w-4xl text-xs leading-5 text-slate-500">
        Частки профілю:{' '}
        {formatPct(PORTFOLIO_PROFILES[profile].weights.conservative * 100, 0)} консервативний кошик,{' '}
        {formatPct(PORTFOLIO_PROFILES[profile].weights.stable * 100, 0)} доларовий шар і{' '}
        {formatPct(PORTFOLIO_PROFILES[profile].weights.growth * 100, 0)} волатильна частка.
        Премія волатильної частки до консервативного кошика:{' '}
        {macro.growthExtra > 0 ? '+' : macro.growthExtra < 0 ? '−' : ''}
        {formatPct(Math.abs(macro.growthExtra) * 100)} в.п. У стрес-сценарії премія може бути
        від’ємною, а разовий депег-шок залежить від ваги доларового шару. Це модель, не прогноз.
      </p>

      <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Усього внесено на рахунок"
          value={formatMoney(result.paidIn, currency)}
          hint={`${formatMonths(months)} · без урахування %`}
        />
        <KpiCard
          label="Краще в реальній оцінці"
          value={formatMoney(bestTrack.real, currency)}
          hint={TRACK_META[bestTrack.id].title}
          tone="indigo"
        />
        <KpiCard
          label="Реальний результат готівки"
          value={`${cashRealProfit >= 0 ? '+' : ''}${formatMoney(cashRealProfit, currency)}`}
          hint="Усі внески в цінах на початок моделі"
          tone={cashRealProfit < 0 ? 'warn' : 'ok'}
        />
        <KpiCard
          label="Портфель vs готівка (реально)"
          value={`${portfolioEdge >= 0 ? '+' : ''}${formatMoney(portfolioEdge, currency)}`}
          hint="Різниця диверсифікованої моделі"
          tone={portfolioEdge >= 0 ? 'ok' : 'warn'}
        />
      </div>

      <section
        aria-labelledby="stress-test-title"
        className="mt-5 border border-slate-300 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
              Перевірка стійкості · модельні умови
            </p>
            <h2 id="stress-test-title" className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
              Стрес-тест: що може піти не так
            </h2>
          </div>
          <span className="tabular text-xs text-slate-500">{formatMonths(months)} · {currency}</span>
        </div>

        <fieldset className="mt-3 grid gap-2 sm:grid-cols-3">
          <legend className="sr-only">Оберіть стрес-фактори</legend>
          {STRESS_OPTIONS.map((factor) => (
            <label
              key={factor.id}
              className="flex cursor-pointer items-start gap-2 border border-slate-200 p-3 text-xs leading-5 text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              <input
                type="checkbox"
                checked={stressFactors[factor.id]}
                onChange={(event) =>
                  setStressFactors((current) => ({
                    ...current,
                    [factor.id]: event.target.checked,
                  }))
                }
                className="mt-1 accent-indigo-700"
              />
              <span>
                <span className="block font-semibold">{factor.title}</span>
                <span className="block text-slate-500">{factor.short}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <p className="mt-2 text-xs leading-5 text-slate-500">
          Умовні припущення: інфляція +8 в.п. на строк до 18 місяців, пауза внесків на
          6 місяців (або весь горизонт, якщо він коротший), комісії +4 в.п. і дохідність
          цифрової частки −2 в.п. Фактори застосовуються до вибраної моделі, а не до прогнозу.
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_1fr_auto] sm:items-center">
          <div>
            <p className="text-xs text-slate-500">Базовий сценарій · портфель, реально</p>
            <p className="tabular mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
              {formatMoney(portfolioTrack.real, currency)}
            </p>
          </div>
          <span aria-hidden="true" className="hidden text-slate-400 sm:block">→</span>
          <div>
            <p className="text-xs text-slate-500">
              {activeStressFactors.length ? 'Зі стрес-факторами' : 'Без додаткового стресу'} · ті самі ціни
            </p>
            <p className="tabular mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
              {formatMoney(stressedPortfolio.real, currency)}
            </p>
          </div>
          <div className="border-l-2 border-amber-500 pl-3">
            <p className="text-xs text-slate-500">
              {stressTest.difference < 0 ? 'Просадка' : 'Різниця'}
            </p>
            <p className="tabular text-sm font-bold text-amber-800 dark:text-amber-300">
              {stressTest.difference > 0 ? '+' : stressTest.difference < 0 ? '−' : ''}
              {formatMoney(Math.abs(stressTest.difference), currency)}
              <span className="ml-1">({stressTest.difference > 0 ? '+' : stressTest.difference < 0 ? '−' : ''}{formatPct(Math.abs(stressTest.differencePct))})</span>
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">
          {activeStressFactors.length ? (
            <>
              У цій моделі {activeStressFactors.map(({ id }) => STRESS_IMPACTS[id]).join('; ')}.
              {' '}Це змінює реальний результат портфеля на{' '}
              <span className="tabular font-semibold">
                {formatMoney(Math.abs(stressTest.difference), currency)} ({stressTest.differencePct > 0 ? '+' : stressTest.differencePct < 0 ? '−' : ''}{formatPct(Math.abs(stressTest.differencePct))})
              </span>{' '}
              проти бази. Буфери: {activeStressFactors.map(({ id }) => STRESS_BUFFERS[id]).join(' ')}
              {' '}Це навчальна модель, не прогноз.
            </>
          ) : (
            <>Увімкніть фактор, щоб побачити його модельний вплив. Для стійкості допомагають резерв ліквідності, посильні внески й перевірка повної вартості інструменту.</>
          )}
        </p>
        <button
          type="button"
          onClick={() => onView('shield')}
          className="mt-3 inline-flex items-center gap-1.5 border-b border-indigo-300 pb-0.5 text-xs font-semibold text-indigo-700 hover:border-indigo-600 dark:text-indigo-300"
        >
          Наступний крок: перевірити фінансові ризики
          <ArrowRightLeft size={13} />
        </button>
      </section>

      <div className="mt-6 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="h-fit min-w-0 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Валюта моделі
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(['UAH', 'USD'] as Currency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => switchCurrency(c)}
                className={`rounded-xl py-2 text-sm font-semibold transition ${
                  currency === c
                    ? 'bg-indigo-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {c === 'UAH' ? 'Гривня' : 'Долар США'}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Вибір змінює ставки й комісії моделі; режим «З урахуванням інфляції» показує
            результат у цінах на початок розрахунку.
          </p>

          <Field id="principal-slider" label={`Стартова сума: ${formatMoney(principal, currency)}`}>
            <input
              id="principal-slider"
              type="range"
              min={limits.principal.min}
              max={limits.principal.max}
              step={limits.principal.step}
              value={principal}
              style={rangeBg(principal, limits.principal.min, limits.principal.max)}
              onChange={(e) => {
                setPrincipal(Number(e.target.value))
                setPresetId(null)
              }}
              className="fs-range w-full"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {limits.principal.quick.map((q) => (
                <button
                  key={q}
                  type="button"
                  aria-label={`Встановити стартову суму ${formatMoney(q, currency)}`}
                  aria-pressed={principal === q}
                  onClick={() => {
                    setPrincipal(q)
                    setPresetId(null)
                  }}
                  className={`tabular rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                    principal === q
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {formatMoney(q, currency)}
                </button>
              ))}
            </div>
          </Field>

          <Field id="monthly-slider" label={`Щомісячне поповнення: ${formatMoney(monthly, currency)}`}>
            <input
              id="monthly-slider"
              type="range"
              min={limits.monthly.min}
              max={limits.monthly.max}
              step={limits.monthly.step}
              value={monthly}
              style={rangeBg(monthly, limits.monthly.min, limits.monthly.max)}
              onChange={(e) => {
                setMonthly(Number(e.target.value))
                setPresetId(null)
              }}
              className="fs-range w-full"
            />
          </Field>

          <Field id="horizon-slider" label={`Горизонт: ${formatMonths(months)} (до 2030)`}>
            <input
              id="horizon-slider"
              type="range"
              min={6}
              max={48}
              step={1}
              value={months}
              style={rangeBg(months, 6, 48)}
              onChange={(e) => {
                setMonths(Number(e.target.value))
                setPresetId(null)
              }}
              className="fs-range w-full"
            />
          </Field>

          <p className="mt-5 border-t border-slate-200 pt-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700">
            Умови 2030 · порівняйте допущення
          </p>
          <div className="mt-2 space-y-2">
            {(Object.values(MACRO) as typeof MACRO.base[]).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMacroId(item.id)
                  setPresetId(null)
                }}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  macroId === item.id
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                }`}
              >
                <p className="text-sm font-semibold text-slate-800 dark:text-white">{item.title}</p>
                <p className="text-xs text-slate-500">{item.hint}</p>
              </button>
            ))}
          </div>
        </aside>

        <div className="min-w-0 space-y-6">
          <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {chartMode === 'nominal'
                    ? 'Номінальна вартість у часі'
                    : 'Реальна купівельна спроможність (у цінах сьогодні)'}
                </p>
                <p className="text-xs text-slate-500">
                  Натисніть на легенду, щоб приховати або повернути лінію.
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setChartMode('nominal')}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    chartMode === 'nominal'
                      ? 'bg-white text-slate-900 dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Номінал
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('real')}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    chartMode === 'real'
                      ? 'bg-white text-slate-900 dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  З урахуванням інфляції
                </button>
              </div>
            </div>

            <div className="h-72 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="2 4" stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: 'var(--chart-tick)' }}
                    tickFormatter={(v: number) => `${v} міс.`}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: 'var(--chart-tick)' }}
                    tickFormatter={formatAxisValue}
                    width={48}
                  />
                  {macro.depegShock > 0 && (
                    <ReferenceLine
                      x={shockChartX}
                      stroke="#EF4444"
                      strokeDasharray="4 4"
                      label={{
                        value: `Шок −${Math.round(macro.depegShock * 100)}%`,
                        position: 'insideTopRight',
                        fill: '#934949',
                        fontSize: 11,
                      }}
                    />
                  )}
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null
                      const monthNum = Number(label ?? 0)
                      return (
                        <div className="rounded-xl border border-slate-300 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900">
                          <p className="mb-1.5 font-semibold text-slate-900 dark:text-white">
                            Місяць {monthNum}
                            {monthNum > 0 ? ` (${formatMonths(monthNum)})` : ''}
                          </p>
                          <div className="space-y-1">
                            {payload.map((entry) => (
                              <div
                                key={String(entry.dataKey)}
                                className="flex items-center justify-between gap-4"
                              >
                                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                  <span
                                    className="inline-block h-2 w-2 rounded-full"
                                    style={{ background: entry.color }}
                                  />
                                  {entry.name}
                                </span>
                                <span className="tabular font-semibold text-slate-900 dark:text-white">
                                  {formatMoney(Number(entry.value ?? 0), currency)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', cursor: 'pointer' }}
                    onClick={(entry) => {
                      const raw = String(entry.dataKey ?? '')
                      const lineId: LineKey =
                        raw === 'paidIn' || raw === 'paidInReal'
                          ? 'paidIn'
                          : (['cash', 'conservative', 'stable', 'portfolio'] as TrackId[]).find(
                              (t) => keys[t] === raw,
                            ) ?? 'cash'
                      toggleLine(lineId)
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={chartMode === 'nominal' ? 'paidIn' : 'paidInReal'}
                    name="Внесено"
                    stroke="#8F8A80"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="none"
                    hide={Boolean(hiddenLines.paidIn)}
                    dot={false}
                  />
                  {(Object.keys(TRACK_META) as TrackId[]).map((id) => (
                    <Area
                      key={id}
                      type="monotone"
                      dataKey={keys[id]}
                      name={TRACK_META[id].short}
                      stroke={TRACK_META[id].color}
                      strokeWidth={2.2}
                      fill="none"
                      hide={Boolean(hiddenLines[id])}
                      dot={false}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="w-full min-w-0 max-w-full overflow-x-auto rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
                  <th className="px-4 py-3 font-medium">Інструмент</th>
                  <th className="px-4 py-3 font-medium">Номінал</th>
                  <th className="px-4 py-3 font-medium">Реальна купівельна спроможність</th>
                  <th className="px-4 py-3 font-medium">
                    {chartMode === 'nominal' ? 'Чиста різниця (номінал)' : 'Чиста різниця (реально)'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.tracks.map((track) => {
                  const delta = chartMode === 'nominal' ? track.profit : track.realProfit
                  return (
                    <tr key={track.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100">
                        <span
                          className="mr-2 inline-block h-2 w-2 rounded-full"
                          style={{ background: TRACK_META[track.id].color }}
                        />
                        {TRACK_META[track.id].title}
                      </td>
                      <td className="tabular whitespace-nowrap px-4 py-3">
                        {formatMoney(track.nominal, currency)}
                      </td>
                      <td className="tabular whitespace-nowrap px-4 py-3">
                        {formatMoney(track.real, currency)}
                      </td>
                      <td
                        className={`tabular whitespace-nowrap px-4 py-3 font-medium ${
                          delta >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {delta >= 0 ? '+' : ''}
                        {formatMoney(delta, currency)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="px-4 py-3 text-xs text-slate-500">
              Усього внесено: {formatMoney(result.paidIn, currency)} номінально ·{' '}
              {formatMoney(cashTrack.paidInReal, currency)} у цінах на початок моделі.
              Інфляція моделі:{' '}
              {formatPct((currency === 'UAH' ? macro.uahInflation : macro.usdInflation) * 100)}{' '}
              річних. Депозит/ОВДП: {formatPct(macro.depositRate * 100)}. USD-шар:{' '}
              {formatPct(macro.stableUsdYield * 100)} мінус комісійний drag{' '}
              {formatPct(macro.digitalFeeDrag * 100)}.
            </p>
            <div className="px-4 pb-4">
              <SourceLinks group="financial" />
            </div>
          </div>

          {showTransferCard && (
            <section className="rounded-3xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft size={18} className="text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Мікро-калькулятор переказу: скільки дійде без втрат
                  </h2>
                </div>
                <label htmlFor="transfer-amount" className="tabular text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  Сума переказу: {formatMoney(transferAmount, 'USD')}
                </label>
              </div>
              <input
                id="transfer-amount"
                type="range"
                min={100}
                max={5000}
                step={50}
                value={transferAmount}
                aria-label={`Сума переказу в доларах США: ${formatMoney(transferAmount, 'USD')}`}
                style={rangeBg(transferAmount, 100, 5000)}
                onChange={(e) => setTransferAmount(Number(e.target.value))}
                className="fs-range mt-3 w-full"
              />
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {transferRails.map((rail) => (
                  <div
                    key={rail.id}
                    className="rounded-2xl border border-indigo-100 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <p className="text-xs font-semibold text-slate-500">{rail.title}</p>
                    <p className="tabular mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                      {formatMoney(rail.netUsd, 'USD', 2)}
                    </p>
                    <p className="tabular text-xs text-red-600 dark:text-red-400">
                      Втрати: −{formatMoney(rail.feeTotal, 'USD', 2)} · {rail.speed}
                    </p>
                    <p className="mt-2 text-[11px] leading-4 text-slate-500">{rail.riskNote}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-slate-600 dark:text-slate-400">
                Навчальне порівняння витрат на типові платіжні рейки, не оферта конкретного банку чи біржі.
              </p>
            </section>
          )}

          <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900/50 dark:bg-amber-950/30">
            <h2 className="text-base font-bold text-amber-950 dark:text-amber-100">
              На що звернути увагу
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-amber-950/90 dark:text-amber-100/90">
              {risks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}

function KpiCard({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string
  value: string
  hint: string
  tone?: 'default' | 'indigo' | 'ok' | 'warn'
}) {
  const valueTone = {
    default: 'text-slate-900 dark:text-white',
    indigo: 'text-indigo-600 dark:text-indigo-400',
    ok: 'text-emerald-600 dark:text-emerald-400',
    warn: 'text-amber-700 dark:text-amber-400',
  }[tone]

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`tabular mt-1.5 text-xl font-extrabold ${valueTone}`}>{value}</p>
      <p className="mt-1 truncate text-[11px] text-slate-400">{hint}</p>
    </div>
  )
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="mt-5 block">
      <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</label>
      <div className="mt-2">{children}</div>
    </div>
  )
}