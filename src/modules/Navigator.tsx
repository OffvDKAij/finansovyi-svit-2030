import { ArrowRight, Clock, Lock, ShieldAlert, ShieldCheck, TrendingDown, Wallet, Waves } from 'lucide-react'
import { useState } from 'react'
import { TermTooltip } from '../components/TermTooltip'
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
  onDemoScenario?: () => void
}

export function Navigator({ onView, onTour, onDemoScenario }: Props) {
  const [goalId, setGoalId] = useState<GoalId>('inflate')
  const goal = GOALS.find((g) => g.id === goalId) ?? GOALS[0]
  const cta = GOAL_CTA[goal.id]

  return (
    <div>
      <div className="mx-auto w-full min-w-0 max-w-[1440px] px-4 pb-8 sm:px-6 lg:px-8">
        <section className="grid gap-10 border-b border-slate-200 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-14 dark:border-slate-800">
          <div>
            <span className="inline-flex items-center gap-2 border-l-2 border-indigo-600 pl-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
              Освітній навігатор · 2026–2030
            </span>
            <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-[1.05] text-slate-900 dark:text-white sm:text-6xl">
              Фінансовий світ 2030
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
              Зрозумійте, як поруч живуть{' '}
              <TermTooltip term="фіат">фіат</TermTooltip>,{' '}
              <TermTooltip term="стейблкоїн">стейблкоїни</TermTooltip> і цифрові гаманці,
              а також навчіться захищати свої гроші ще до 2030 року. Без реєстрації, без карток і
              без збору персональних даних.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onView('simulator')}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
              >
                Симулятор сценаріїв
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => onView('shield')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500"
              >
                Тренажер безпеки
              </button>
              <button
                type="button"
                onClick={() => onView('pulse')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500"
              >
                Пульс 2030
              </button>
              {onTour && (
                <button
                  type="button"
                  onClick={onTour}
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300"
                >
                  Як користуватися сервісом · 2–3 хв
                </button>
              )}
              {onDemoScenario && (
                <button
                  type="button"
                  onClick={onDemoScenario}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-400"
                >
                  Відкрити демо-сценарій
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="border border-slate-300 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  На горизонті 2030
                </p>
                <span className="tabular border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  3 базові орієнтири
                </span>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-3 border-t border-slate-200 py-3 dark:border-slate-800">
                  <Clock size={17} className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <span className="tabular mr-2 border border-indigo-200 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:border-indigo-900 dark:text-indigo-300">
                      24/7
                    </span>
                    Платежі стають миттєвими, але помилки теж трапляються швидше.
                  </div>
                </li>
                <li className="flex items-start gap-3 border-t border-slate-200 py-3 dark:border-slate-800">
                  <Lock size={17} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <span className="mr-2 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:border-amber-900 dark:text-amber-300">
                      Custodial vs Self
                    </span>
                    Доларовий шар доступніший, але{' '}
                    <TermTooltip term="кастодіальний">кастодіальний</TermTooltip> ризик нікуди не
                    зникає.
                  </div>
                </li>
                <li className="flex items-start gap-3 border-t border-slate-200 py-3 text-emerald-900 dark:border-slate-800 dark:text-emerald-100">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <span className="tabular mr-2 border border-emerald-300 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900 dark:border-emerald-800 dark:text-emerald-200">
                      5-sec check
                    </span>
                    Найдешевший захист: перевірте домен, мережу й обіцянку «гарантованого %».
                  </div>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onView('simulator')}
              className="group flex w-full items-center justify-between gap-4 border border-slate-300 bg-white px-5 py-3.5 text-left transition hover:border-indigo-500 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-400 dark:hover:bg-indigo-950/30"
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
                  className={`border p-4 text-left transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40'
                      : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/30'
                  }`}
                >
                  <Icon className={active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'} size={20} />
                  <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.eyebrow}</p>
                </button>
              )
            })}
          </div>

          <div className="mt-6 border border-slate-300 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{goal.summary}</p>

            <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Ваш маршрут: розібрати задачу → порівняти варіанти → зробити безпечний наступний крок
            </p>
            <ol className="mt-3 grid gap-4 md:grid-cols-3">
              {goal.steps.map((step, i) => (
                <li key={step.title} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Крок {i + 1}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{step.title}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">{step.text}</p>
                </li>
              ))}
            </ol>

            <div className="mt-8 w-full min-w-0 max-w-full overflow-x-auto">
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
          </div>
        </section>
      </div>
    </div>
  )
}