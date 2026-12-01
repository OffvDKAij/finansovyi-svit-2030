import { Check, CheckCircle2, Copy, RotateCcw, XCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Disclaimer } from '../components/TermTooltip'
import { HYGIENE_CHECKLIST, QUESTIONS } from '../data/quiz'

export function Shield() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [results, setResults] = useState<Record<string, boolean>>({})
  const [done, setDone] = useState(false)
  const [copied, setCopied] = useState(false)
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({})

  const question = QUESTIONS[index]
  const answered = picked !== null
  const correct = question.options.find((o) => o.id === picked)?.correct ?? false

  const score = useMemo(
    () => Object.values(results).filter(Boolean).length,
    [results],
  )
  const indexPct = useMemo(
    () => Math.round((score / QUESTIONS.length) * 100),
    [score],
  )

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2500)
    return () => window.clearTimeout(timer)
  }, [copied])

  const choose = (id: string) => {
    if (picked) return
    setPicked(id)
    const isCorrect = Boolean(question.options.find((o) => o.id === id)?.correct)
    setResults((prev) => ({ ...prev, [question.id]: isCorrect }))
  }

  const next = () => {
    if (index + 1 >= QUESTIONS.length) {
      setDone(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setIndex((i) => i + 1)
    setPicked(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reset = () => {
    setIndex(0)
    setPicked(null)
    setResults({})
    setDone(false)
    setCopied(false)
    setCheckedItems({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleChecklistItem = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  const copyChecklist = async () => {
    const text = [
      'Чек-лист цифрової гігієни — Фінансовий світ 2030',
      '',
      ...HYGIENE_CHECKLIST.map((item, idx) => `${checkedItems[idx] ? '☑' : '☐'} ${item}`),
      '',
      'Освітній матеріал, не фінансова рекомендація.',
    ].join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      if (ok) setCopied(true)
    }
  }

  if (done) {
    const label =
      indexPct >= 85
        ? 'Міцний щит'
        : indexPct >= 60
          ? 'Добре, але є прогалини'
          : 'Варто пройти ще раз'

    const toneBar =
      indexPct >= 85
        ? 'bg-emerald-500'
        : indexPct >= 60
          ? 'bg-amber-500'
          : 'bg-red-500'

    return (
      <div className="mx-auto max-w-3xl px-4 py-10 pb-16">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Ваш індекс фінансової безпеки
        </h1>
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="tabular text-6xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {indexPct}%
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-800 dark:text-white">{label}</p>
          <div className="mx-auto mt-4 h-2.5 max-w-xs overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full transition-all duration-500 ${toneBar}`}
              style={{ width: `${indexPct}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Правильних відповідей: {score} з {QUESTIONS.length}. Індекс = частка коректних рішень у
            змодельованих ситуаціях, не кредитний рейтинг.
          </p>
        </div>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Підсумок по ситуаціях
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {QUESTIONS.map((q, i) => {
              const ok = results[q.id]
              return (
                <li
                  key={q.id}
                  className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-xs ${
                    ok
                      ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100'
                      : 'bg-red-50 text-red-950 dark:bg-red-950/30 dark:text-red-100'
                  }`}
                >
                  {ok ? (
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle size={15} className="mt-0.5 shrink-0 text-red-600" />
                  )}
                  <span>
                    <span className="font-semibold">Кейс {i + 1}:</span> {q.fiveSeconds}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Чек-лист цифрової гігієни
              </h2>
              <p className="text-xs text-slate-500">
                Позначте пункти, які вже виконуєте, або скопіюйте список для себе.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void copyChecklist()}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              {copied ? 'Скопійовано' : 'Копіювати'}
            </button>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {HYGIENE_CHECKLIST.map((item, idx) => {
              const checked = Boolean(checkedItems[idx])
              return (
                <li key={item}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 px-3 py-2.5 transition hover:bg-slate-100 dark:bg-slate-800/70 dark:hover:bg-slate-800">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleChecklistItem(idx)}
                      className="mt-1 h-4 w-4 shrink-0 rounded accent-indigo-600"
                    />
                    <span className={checked ? 'text-slate-400 line-through' : ''}>{item}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        </section>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <RotateCcw size={16} />
            Пройти знову
          </button>
        </div>
        <div className="mt-6">
          <Disclaimer />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 pb-16">
      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
        Тренажер безпеки та антифрод
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
        Фінансовий щит
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {QUESTIONS.length} реалістичних ситуацій. Після відповіді — чому це небезпечно, як
        розпізнати за 5 секунд і що робити.
      </p>

      <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${((index + (answered ? 1 : 0)) / QUESTIONS.length) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-400">
        Ситуація {index + 1} з {QUESTIONS.length}
      </p>

      <article className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">{question.situation}</p>
        <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">{question.prompt}</p>
        <div className="mt-3 space-y-2">
          {question.options.map((option) => {
            let cls =
              'w-full rounded-2xl border px-4 py-3 text-left text-sm transition border-slate-200 hover:border-indigo-300 dark:border-slate-700'
            if (answered) {
              if (option.correct) {
                cls =
                  'w-full rounded-2xl border px-4 py-3 text-left text-sm border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
              } else if (option.id === picked) {
                cls =
                  'w-full rounded-2xl border px-4 py-3 text-left text-sm border-red-400 bg-red-50 dark:bg-red-950/40'
              } else {
                cls =
                  'w-full rounded-2xl border px-4 py-3 text-left text-sm border-slate-200 opacity-60 dark:border-slate-800'
              }
            }
            return (
              <button
                key={option.id}
                type="button"
                disabled={answered}
                onClick={() => choose(option.id)}
                className={cls}
              >
                {option.text}
              </button>
            )
          })}
        </div>

        {answered && (
          <div className="mt-6 space-y-3">
            <Callout title="Чому це небезпечно" tone={correct ? 'ok' : 'bad'}>
              {question.why}
            </Callout>
            <Callout title="Як розпізнати за 5 секунд" tone="info">
              {question.fiveSeconds}
            </Callout>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Правильний алгоритм
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm text-slate-700 dark:text-slate-200">
                {question.action.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <button
              type="button"
              onClick={next}
              className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              {index + 1 === QUESTIONS.length ? 'Побачити індекс' : 'Далі'}
            </button>
          </div>
        )}
      </article>
      <div className="mt-6">
        <Disclaimer compact />
      </div>
    </div>
  )
}

function Callout({
  title,
  children,
  tone,
}: {
  title: string
  children: string
  tone: 'ok' | 'bad' | 'info'
}) {
  const map = {
    ok: 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100',
    bad: 'border-red-200 bg-red-50 text-red-950 dark:border-red-900 dark:bg-red-950/30 dark:text-red-100',
    info: 'border-indigo-200 bg-indigo-50 text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-100',
  }
  return (
    <div className={`rounded-2xl border p-4 text-sm ${map[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{title}</p>
      <p className="mt-1 leading-6">{children}</p>
    </div>
  )
}
