import { useMemo, useState, type ReactNode } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Disclaimer } from '../components/TermTooltip'
import { PRESETS, type PresetId } from '../data/presets'
import {
  CURRENCY_LIMITS,
  MACRO,
  MODEL_FX_UAH_PER_USD,
  TRACK_META,
  clampAndStep,
  risksFor,
  simulate,
  type Currency,
  type MacroId,
  type SeriesPoint,
  type TrackId,
} from '../lib/finance'
import { formatMoney, formatMonths, formatPct } from '../lib/format'

type ChartMode = 'nominal' | 'real'

function formatAxisValue(value: number): string {
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs < 1000) return `${Math.round(value)}`
  if (abs < 10000) return `${(value / 1000).toFixed(1).replace('.0', '')}k`
  return `${Math.round(value / 1000)}k`
}

export function Simulator() {
  const initial = PRESETS[0]
  const [presetId, setPresetId] = useState<PresetId | null>(initial.id)
  const [principal, setPrincipal] = useState(initial.principal)
  const [monthly, setMonthly] = useState(initial.monthly)
  const [months, setMonths] = useState(initial.months)
  const [currency, setCurrency] = useState<Currency>(initial.currency)
  const [macroId, setMacroId] = useState<MacroId>(initial.macro)
  const [chartMode, setChartMode] = useState<ChartMode>('nominal')

  const applyPreset = (id: PresetId) => {
    const preset = PRESETS.find((p) => p.id === id)
    if (!preset) return
    setPresetId(preset.id)
    setPrincipal(preset.principal)
    setMonthly(preset.monthly)
    setMonths(preset.months)
    setCurrency(preset.currency)
    setMacroId(preset.macro)
  }

  const switchCurrency = (next: Currency) => {
    if (next === currency) return
    const limits = CURRENCY_LIMITS[next]
    const factor = next === 'USD' ? 1 / MODEL_FX_UAH_PER_USD : MODEL_FX_UAH_PER_USD
    setPrincipal((v) =>
      clampAndStep(v * factor, limits.principal.min, limits.principal.max, limits.principal.step),
    )
    setMonthly((v) =>
      clampAndStep(v * factor, limits.monthly.min, limits.monthly.max, limits.monthly.step),
    )
    setCurrency(next)
    setPresetId(null)
  }

  const limits = CURRENCY_LIMITS[currency]
  const macro = MACRO[macroId]
  const result = useMemo(
    () => simulate({ principal, monthly, months, currency, macro }),
    [principal, monthly, months, currency, macro],
  )

  const chartData = useMemo(
    () =>
      result.series.filter(
        (_, i) => i % Math.max(1, Math.round(months / 16)) === 0 || i === months,
      ),
    [result.series, months],
  )

  const preset = presetId ? PRESETS.find((p) => p.id === presetId) : undefined
  const showTransferHint = Boolean(preset?.transferHint) || (currency === 'USD' && monthly === 0)
  const transferHintText =
    preset?.transferHint ?? PRESETS.find((p) => p.id === 'transfer')?.transferHint
  const risks = risksFor({ currency, macro: macroId, monthly, principal })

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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-16">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
        Симулятор: фіат vs стейблкоїни vs портфель
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
        Порівняйте, як умовна сума змінюється в часі. Повзунки працюють локально в
        браузері. Це не прогноз ринку й не порада купувати конкретний актив.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => applyPreset(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              presetId === item.id
                ? 'bg-indigo-600 text-white'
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

      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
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

          <Field label={`Стартова сума: ${formatMoney(principal, currency)}`}>
            <input
              type="range"
              min={limits.principal.min}
              max={limits.principal.max}
              step={limits.principal.step}
              value={principal}
              onChange={(e) => {
                setPrincipal(Number(e.target.value))
                setPresetId(null)
              }}
              className="w-full"
            />
          </Field>
          <Field label={`Щомісячне поповнення: ${formatMoney(monthly, currency)}`}>
            <input
              type="range"
              min={limits.monthly.min}
              max={limits.monthly.max}
              step={limits.monthly.step}
              value={monthly}
              onChange={(e) => {
                setMonthly(Number(e.target.value))
                setPresetId(null)
              }}
              className="w-full"
            />
          </Field>
          <Field label={`Горизонт: ${formatMonths(months)} (до 2030)`}>
            <input
              type="range"
              min={6}
              max={48}
              step={1}
              value={months}
              onChange={(e) => {
                setMonths(Number(e.target.value))
                setPresetId(null)
              }}
              className="w-full"
            />
          </Field>

          <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Сценарій інфляції / дохідності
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
          <div className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {chartMode === 'nominal'
                    ? 'Номінальний залишок у часі'
                    : 'Реальна купівельна спроможність (у цінах сьогодення)'}
                </p>
                <p className="text-xs text-slate-500">
                  Пунктирна лінія показує суму власних внесків без нарахувань.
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
                <LineChart data={chartData}>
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
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="paidIn"
                    name="Внесено"
                    stroke="#64748B"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                  {(Object.keys(TRACK_META) as TrackId[]).map((id) => (
                    <Line
                      key={id}
                      type="monotone"
                      dataKey={keys[id]}
                      name={TRACK_META[id].short}
                      stroke={TRACK_META[id].color}
                      strokeWidth={2.2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
                  <th className="px-4 py-3 font-medium">Інструмент</th>
                  <th className="px-4 py-3 font-medium">Номінал</th>
                  <th className="px-4 py-3 font-medium">Реальна купівельна спроможність</th>
                  <th className="px-4 py-3 font-medium">
                    {chartMode === 'nominal' ? 'Після внесків (номінал)' : 'Після внесків (реально)'}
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
              Внесено разом: {formatMoney(result.paidIn, currency)}. Інфляція моделі:{' '}
              {formatPct((currency === 'UAH' ? macro.uahInflation : macro.usdInflation) * 100)}{' '}
              річних. Депозит/ОВДП: {formatPct(macro.depositRate * 100)}. USD-шар:{' '}
              {formatPct(macro.stableUsdYield * 100)} мінус комісійний дрейф{' '}
              {formatPct(macro.digitalFeeDrag * 100)}.
            </p>
          </div>

          {showTransferHint && transferHintText && (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100">
              {transferHintText}
            </div>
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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mt-5 block">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  )
}
