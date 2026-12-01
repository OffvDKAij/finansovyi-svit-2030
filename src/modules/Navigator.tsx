import { ArrowRight, Clock, Lock, ShieldAlert, ShieldCheck, TrendingDown, Wallet, Waves } from 'lucide-react'
import { useState } from 'react'
import { Disclaimer, TermTooltip } from '../components/TermTooltip'
import { GOALS, type GoalId } from '../data/navigator'
import type { View } from '../types'

const ICONS: Record<GoalId, typeof Wallet> = {
  inflate: Waves,
  freelance: Wallet,
  fraud: ShieldAlert,
}

const GOAL_CTA: Record<GoalId, { label: string; view: View }> = {
  inflate: { label: 'Перевірити в Симуляторі сценаріїв', view: 'simulator' },
  freelance: { label: 'Порівняти сценарій у Симуляторі', view: 'simulator' },
  fraud: { label: 'Пройти тренажер «Фінансовий щит»', view: 'shield' },
}

type Props = {
  onView: (view: View) => void
  onTour?: () => void
}

export function Navigator({ onView, onTour }: Props) {
  const [goalId, setGoalId] = useState<GoalId>('inflate')
  const goal = GOALS.find((g) => g.id === goalId) ?? GOALS[0]
  const cta = GOAL_CTA[goal.id]

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] bg-[radial-gradient(ellipse_65%_55%_at_20%_0%,rgba(79,70,229,0.12),transparent),radial-gradient(ellipse_55%_45%_at_85%_10%,rgba(16,185,129,0.10),transparent)] dark:bg-[radial-gradient(ellipse_65%_55%_at_20%_0%,rgba(79,70,229,0.22),transparent),radial-gradient(ellipse_55%_45%_at_85%_10%,rgba(16,185,129,0.14),transparent)]"
      />

      <div className="mx-auto max-w-6xl px-4 pb-16">
        <section className="grid gap-10 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/90 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              Освітній навігатор · 2026–2030
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Фінансовий світ 2030
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
              Зрозумійте, як поруч живуть{' '}
              <TermTooltip term="фіат">фіат</TermTooltip>,{' '}
              <TermTooltip term="стейблкоїн">стейблкоїни</TermTooltip> і цифрові гаманці —
              і навчіться захищати свої гроші ще до 2030 року. Без реєстрації, без карток і
              без збору персональних даних.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onView('simulator')}
                className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                Симулятор сценаріїв
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => onView('shield')}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Тренажер безпеки
              </button>
              <button
                type="button"
                onClick={() => onView('pulse')}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Пульс 2030
              </button>
              {onTour && (
                <button
                  type="button"
                  onClick={onTour}
                  className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300"
                >
                  Експрес-тур за 60 секунд
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  На горизонті 2030
                </p>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  3 базові орієнтири
                </span>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/70">
                  <Clock size={17} className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <span className="mr-2 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      24/7
                    </span>
                    Платежі стають миттєвими — помилки теж.
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/70">
                  <Lock size={17} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <span className="mr-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      Custodial vs Self
                    </span>
                    Доларовий шар доступніший, але{' '}
                    <TermTooltip term="кастодіальний">кастодіальний</TermTooltip> ризик нікуди не
                    зникає.
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-3 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <span className="mr-2 rounded bg-emerald-200/70 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900 dark:bg-emerald-900 dark:text-emerald-200">
                      5-sec check
                    </span>
                    Найдешевший захист — навичка перевірити домен, мережу й обіцянку «гарантованого %».
                  </div>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onView('simulator')}
              className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-left shadow-xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                  <TrendingDown size={18} />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Живий приклад: інфляція 10%/рік за 4 роки
                  </p>
                  <p className="tabular text-sm font-bold text-slate-900 dark:text-white">
                    10 000 ₴ у 2026 → ~6 830 ₴ купівельної сили у 2030
                  </p>
                </div>
              </div>
              <ArrowRight
                size={16}
                className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
              />
            </button>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Оберіть вашу задачу</h2>
          <p className="mt-1 text-sm text-slate-500">
            Інтерактивний навігатор порівнює звичний підхід і цифрові інструменти.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {GOALS.map((item) => {
              const Icon = ICONS[item.id]
              const active = item.id === goalId
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGoalId(item.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 shadow-sm dark:bg-indigo-950/40'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <Icon className={active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'} size={20} />
                  <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.eyebrow}</p>
                </button>
              )
            })}
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{goal.summary}</p>

            <ol className="mt-6 grid gap-4 md:grid-cols-3">
              {goal.steps.map((step, i) => (
                <li key={step.title} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Крок {i + 1}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{step.title}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">{step.text}</p>
                </li>
              ))}
            </ol>

            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-700">
                    <th className="py-2 pr-3 font-medium">Критерій</th>
                    <th className="py-2 pr-3 font-medium">Традиційний підхід</th>
                    <th className="py-2 pr-3 font-medium">Цифрові інструменти 2030</th>
                    <th className="py-2 font-medium text-amber-700 dark:text-amber-400">Прихований ризик</th>
                  </tr>
                </thead>
                <tbody>
                  {goal.rows.map((row) => (
                    <tr key={row.title} className="border-b border-slate-100 align-top dark:border-slate-800">
                      <td className="py-3 pr-3 font-semibold text-slate-800 dark:text-slate-100">{row.title}</td>
                      <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">{row.traditional}</td>
                      <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">{row.digital}</td>
                      <td className="py-3 text-amber-800 dark:text-amber-200">{row.risk}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100 sm:flex-row sm:items-center sm:justify-between">
              <p>{goal.verdict}</p>
              <button
                type="button"
                onClick={() => onView(cta.view)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                {cta.label}
                <ArrowRight size={14} />
              </button>
            </div>
            <div className="mt-4">
              <Disclaimer compact />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}