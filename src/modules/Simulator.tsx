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
import { Disclaimer } from '../components/TermTooltip'
import { SourceLinks } from '../components/SourceLinks'
import { PRESETS, type PresetId } from '../data/presets'
import {
  CURRENCY_LIMITS,
  MACRO,
  MODEL_FX_UAH_PER_USD,
  TRACK_META,
  clampAndStep,
  compareTransferRails,
  risksFor,
  simulate,
  type Currency,
  type MacroId,
  type SeriesPoint,
  type TrackId,
} from '../lib/finance'
import { formatMoney, formatMonths, formatPct } from '../lib/format'

type ChartMode = 'nominal' | 'real'
type LineKey = TrackId | 'paidIn'
type ProfileId = 'conservative' | 'balanced' | 'dynamic'

const PROFILE_WEIGHTS: Record<ProfileId, { conservative: number; stable: number; growth: number }> = {
  conservative: { conservative: 0.70, stable: 0.25, growth: 0.05 },
  balanced: { conservative: 0.40, stable: 0.40, growth: 0.20 },
  dynamic: { conservative: 0.20, stable: 0.45, growth: 0.35 },
}

function formatAxisValue(value: number): string {
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs < 1000) return `${Math.round(value)}`
  if (abs < 10000) return `${(value / 1000).toFixed(1).replace('.0', '')}k`
  return `${Math.round(value / 1000)}k`
}

export function Simulator() {
  const initial = PRESETS[0]
  const linked = (() => {
    const queryText = window.location.hash.split('?')[1]
    if (!queryText) return null
    const params = new URLSearchParams(queryText)
    const currencyValue = params.get('c')
    const macroValue = params.get('s')
    const profileValue = params.get('profile')
    const currency = currencyValue === 'USD' || currencyValue === 'UAH' ? currencyValue : initial.currency
    const macro = macroValue === 'calm' || macroValue === 'base' || macroValue === 'stress' ? macroValue : initial.macro
    const profile: ProfileId =
      profileValue === 'conservative' || profileValue === 'balanced' || profileValue === 'dynamic'
        ? profileValue
        : 'balanced'
    const parsedPrincipal = Number(params.get('p'))
    const parsedMonthly = Number(params.get('m'))
    const parsedMonths = Number(params.get('t'))
    const limits = CURRENCY_LIMITS[currency]
    return {
      principal: Number.isFinite(parsedPrincipal) ? clampAndStep(parsedPrincipal, limits.principal.min, limits.principal.max, limits.principal.step) : initial.principal,
      monthly: Number.isFinite(parsedMonthly) ? clampAndStep(parsedMonthly, limits.monthly.min, limits.monthly.max, limits.monthly.step) : initial.monthly,
      months: Number.isFinite(parsedMonths) ? Math.min(48, Math.max(6, Math.round(parsedMonths))) : initial.months,
      currency,
      macro,
      profile,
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
  const [profile, setProfile] = useState<ProfileId>(linked?.profile ?? 'balanced')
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
  const result = useMemo(
    () => simulate({ principal, monthly, months, currency, macro, weights: PROFILE_WEIGHTS[profile] }),
    [principal, monthly, months, currency, macro, profile],
  )

  const shareScenario = async () => {
    const params = new URLSearchParams({
      p: String(principal),
      m: String(monthly),
      t: String(months),
      c: currency,
      s: macroId,
      profile,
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
      background: `linear-gradient(to right, #4f46e5 ${pct}%, rgba(148,163,184,0.28) ${pct}%)`,
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Симулятор: фіат vs стейблкоїни vs портфель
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
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              presetId === item.id
                ? 'bg-indigo-600 text-white shadow-xs'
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
        {([
          ['conservative', 'Обережний'],
          ['balanced', 'Збалансований'],
          ['dynamic', 'Динамічний'],
        ] as [ProfileId, string][]).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setProfile(id)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${profile === id ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}
          >
            {label}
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

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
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
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {c === 'UAH' ? 'Гривня' : 'Долар США'}
              </button>
            ))}
          </div>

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
                  className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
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

          <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Сценарій інфляції / технологій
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
                className={`w-full rounded-xl border p-3 text-left transition ${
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
          <div className="mt-4">
            <Disclaimer compact />
          </div>
        </aside>

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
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
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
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
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  З урахуванням інфляції
                </button>
              </div>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gradPortfolio" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradStable" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.16} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.22} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: '#94A3B8' }}
                    tickFormatter={(v: number) => `${v} міс.`}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#94A3B8' }}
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
                        fill: '#EF4444',
                        fontSize: 11,
                      }}
                    />
                  )}
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null
                      const monthNum = Number(label ?? 0)
                      return (
                        <div className="rounded-2xl border border-slate-200 bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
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
                    stroke="#64748B"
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
                      fill={
                        id === 'portfolio'
                          ? 'url(#gradPortfolio)'
                          : id === 'stable'
                            ? 'url(#gradStable)'
                            : 'none'
                      }
                      hide={Boolean(hiddenLines[id])}
                      dot={false}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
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
                      {formatMoney(rail.netUsd, 'USD')}
                    </p>
                    <p className="tabular text-xs text-red-600 dark:text-red-400">
                      Втрати: −{formatMoney(rail.feeTotal, 'USD')} · {rail.speed}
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
            <div className="mt-4">
              <Disclaimer />
            </div>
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
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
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