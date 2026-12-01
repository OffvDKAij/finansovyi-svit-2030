import { ArrowRight, ShieldAlert, Wallet, Waves } from 'lucide-react'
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
}

export function Navigator({ onView }: Props) {
  const [goalId, setGoalId] = useState<GoalId>('inflate')
  const goal = GOALS.find((g) => g.id === goalId) ?? GOALS[0]
  const cta = GOAL_CTA[goal.id]

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <section className="grid gap-10 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Освітній навігатор · 2026–2030
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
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
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Симулятор сценаріїв
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => onView('shield')}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Тренажер безпеки
            </button>
            <button
              type="button"
              onClick={() => onView('pulse')}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Пульс 2030
            </button>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-500">На горизонті 2030</p>
          <ul className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <li className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/70">
              Платежі стають миттєвими — помилки теж.
            </li>
            <li className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/70">
              Доларовий шар доступніший, але{' '}
              <TermTooltip term="кастодіальний">кастодіальний</TermTooltip> ризик нікуди не
              зникає.
            </li>
            <li className="rounded-2xl bg-emerald-50 p-3 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
              Найдешевший захист — навичка перевірити домен, мережу й обіцянку «гарантованого %».
            </li>
          </ul>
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
                <Icon className={active ? 'text-indigo-600' : 'text-slate-400'} size={20} />
                <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                <p className="mt-1 text-xs text-slate-500">{item.eyebrow}</p>
              </button>
            )
          })}
        </div>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{goal.summary}</p>

          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {goal.steps.map((step, i) => (
              <li key={step.title} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-xs font-semibold text-indigo-600">Крок {i + 1}</p>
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
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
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
  )
}
