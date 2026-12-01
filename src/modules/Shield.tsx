import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Globe,
  Lock,
  MessageSquareWarning,
  Network,
  RotateCcw,
  Wifi,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Disclaimer } from '../components/TermTooltip'
import { HYGIENE_CHECKLIST, QUESTIONS, type QuizPreview } from '../data/quiz'

export function Shield() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [results, setResults] = useState<Record<string, boolean>>({})
  const [done, setDone] = useState(false)
  const [copied, setCopied] = useState(false)
  const [summaryCopied, setSummaryCopied] = useState(false)
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({})

  const question = QUESTIONS[index]
  const answered = picked !== null
  const correct = question.options.find((o) => o.id === picked)?.correct ?? false

  const score = useMemo(() => Object.values(results).filter(Boolean).length, [results])
  const indexPct = useMemo(() => Math.round((score / QUESTIONS.length) * 100), [score])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2500)
    return () => window.clearTimeout(timer)
  }, [copied])

  useEffect(() => {
    if (!summaryCopied) return
    const timer = window.setTimeout(() => setSummaryCopied(false), 2500)
    return () => window.clearTimeout(timer)
  }, [summaryCopied])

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
    setSummaryCopied(false)
    setCheckedItems({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleChecklistItem = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  const copyTextSafe = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      return ok
    }
  }

  const copyChecklist = async () => {
    const text = [
      '???-???? ???????? ??????? ? ?????????? ???? 2030',
      '',
      ...HYGIENE_CHECKLIST.map((item, idx) => `${checkedItems[idx] ? '?' : '?'} ${item}`),
      '',
      '???????? ????????, ?? ????????? ????????????.',
    ].join('\n')
    if (await copyTextSafe(text)) setCopied(true)
  }

  const copySummary = async () => {
    const missed = QUESTIONS.filter((q) => !results[q.id]).map((q) => `- ${q.fiveSeconds}`)
    const text = [
      `?????? ?????????? ???????: ${indexPct}% (${score}/${QUESTIONS.length})`,
      '???????? ??????????? ???? ? ?????????? ???? 2030',
      '',
      missed.length ? '?? ?? ???????? ?????:\n' + missed.join('\n') : '??? ????? ???????? ??? ???????.',
      '',
      '????????? ???????? ????????? ??? ???????????? ?????.',
    ].join('\n')
    if (await copyTextSafe(text)) setSummaryCopied(true)
  }

  const downloadBadgeSvg = () => {
    const label =
      indexPct >= 85
        ? '?????? ???'
        : indexPct >= 60
          ? '?????, ??? ? ?????????'
          : '????? ?????? ?? ???'
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320" fill="none">
  <rect width="640" height="320" rx="24" fill="#0F172A"/>
  <rect x="20" y="20" width="600" height="280" rx="18" stroke="#334155" stroke-width="1.5"/>
  <text x="48" y="72" fill="#818CF8" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700">?????????? ???? 2030 ? EDTOP ? TRUSTEE PLUS</text>
  <text x="48" y="108" fill="#F8FAFC" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="700">?????? ?????????? ???????</text>
  <text x="48" y="198" fill="#10B981" font-family="Inter, Arial, sans-serif" font-size="72" font-weight="800">${indexPct}%</text>
  <text x="48" y="236" fill="#E2E8F0" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="600">${label} (${score} ? ${QUESTIONS.length} ??????)</text>
  <text x="48" y="274" fill="#64748B" font-family="Inter, Arial, sans-serif" font-size="12">???????? ????????? ????????? ? Zero Sensitive Data</text>
</svg>`
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'financial-shield-score.svg'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (done) {
    const label =
      indexPct >= 85
        ? '?????? ???'
        : indexPct >= 60
          ? '?????, ??? ? ?????????'
          : '????? ?????? ?? ???'

    const toneBar =
      indexPct >= 85 ? 'bg-emerald-500' : indexPct >= 60 ? 'bg-amber-500' : 'bg-red-500'

    return (
      <div className="mx-auto max-w-3xl px-4 py-10 pb-16">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          ??? ?????? ?????????? ???????
        </h1>
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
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
            ?????????? ??????????: {score} ? {QUESTIONS.length}. ?????? = ?????? ????????? ?????? ?
            ????????????? ?????????, ?? ????????? ???????.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => void copySummary()}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {summaryCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              {summaryCopied ? '???????? ???????????' : '???????? ????????'}
            </button>
            <button
              type="button"
              onClick={downloadBadgeSvg}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download size={14} />
              ??????????? ?????? (SVG)
            </button>
          </div>
        </div>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            ???????? ?? ?????????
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
                    <span className="font-semibold">???? {i + 1}:</span> {q.fiveSeconds}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                ???-???? ???????? ???????
              </h2>
              <p className="text-xs text-slate-500">
                ???????? ??????, ??? ??? ?????????, ??? ????????? ?????? ??? ????.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void copyChecklist()}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              {copied ? '???????????' : '?????????'}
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
            ?????? ?????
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
        ???????? ??????? ?? ????????
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
        ?????????? ???
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {QUESTIONS.length} ???????????? ????????. ????? ????????? ? ???? ?? ??????????, ??
        ?????????? ?? 5 ?????? ? ?? ??????.
      </p>

      <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${((index + (answered ? 1 : 0)) / QUESTIONS.length) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-400">
        ???????? {index + 1} ? {QUESTIONS.length}
      </p>

      <article className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <MockupPreview preview={question.preview} />

        <p className="mt-4 text-sm leading-6 text-slate-700 dark:text-slate-200">
          {question.situation}
        </p>
        <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
          {question.prompt}
        </p>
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
            <Callout title="???? ?? ??????????" tone={correct ? 'ok' : 'bad'}>
              {question.why}
            </Callout>
            <Callout title="?? ?????????? ?? 5 ??????" tone="info">
              {question.fiveSeconds}
            </Callout>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                ?????????? ????????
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
              {index + 1 === QUESTIONS.length ? '???????? ??????' : '????'}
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

function MockupPreview({ preview }: { preview: QuizPreview }) {
  if (preview.kind === 'chat') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <MessageSquareWarning size={15} className="text-indigo-600 dark:text-indigo-400" />
            <span className="font-semibold text-slate-900 dark:text-white">{preview.sender}</span>
            <span className="font-mono text-[11px] text-slate-400">{preview.handle}</span>
          </div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            {preview.badge}
          </span>
        </div>
        <p className="mt-2.5 rounded-xl bg-white p-3 text-xs leading-5 text-slate-700 shadow-2xs dark:bg-slate-900 dark:text-slate-300">
          {preview.message}
        </p>
        <div className="mt-2 inline-flex rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
          {preview.actionLabel}
        </div>
      </div>
    )
  }

  if (preview.kind === 'browser') {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
            <Lock size={12} className="text-emerald-600" />
            <span>{preview.url}</span>
          </div>
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
            {preview.warningBadge}
          </span>
        </div>
        <div className="p-3.5">
          <p className="text-xs font-bold text-slate-900 dark:text-white">{preview.headline}</p>
          <p className="mt-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-[11px] text-slate-500 dark:border-slate-700 dark:bg-slate-900">
            {preview.fieldLabel}
          </p>
        </div>
      </div>
    )
  }

  if (preview.kind === 'promo') {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-900 dark:text-white">{preview.title}</span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {preview.yieldText}
          </span>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle size={14} className="shrink-0" />
          {preview.condition}
        </p>
      </div>
    )
  }

  if (preview.kind === 'network') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <Network size={15} className="text-indigo-600 dark:text-indigo-400" />
          ????? ?????? ??? {preview.asset}
        </div>
        <div className="mt-2.5 grid gap-2 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-white p-2.5 dark:border-emerald-900/60 dark:bg-slate-900">
            <span className="text-[10px] uppercase text-slate-400">?????? ?????</span>
            <p className="font-semibold text-emerald-700 dark:text-emerald-400">{preview.requiredNet}</p>
          </div>
          <div className="rounded-xl border border-red-200 bg-white p-2.5 dark:border-red-900/60 dark:bg-slate-900">
            <span className="text-[10px] uppercase text-slate-400">??????? ????</span>
            <p className="font-semibold text-red-600 dark:text-red-400">{preview.chosenNet}</p>
          </div>
        </div>
      </div>
    )
  }

  if (preview.kind === 'wifi') {
    return (
      <div className="grid gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex items-center gap-2 rounded-xl bg-white p-2.5 dark:bg-slate-900">
          <Wifi size={16} className="shrink-0 text-amber-600" />
          <div>
            <p className="text-[10px] text-slate-400">??????</p>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{preview.ssid}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white p-2.5 dark:bg-slate-900">
          <Globe size={16} className="shrink-0 text-red-500" />
          <div>
            <p className="text-[10px] text-slate-400">{preview.noteTitle}</p>
            <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">{preview.notePreview}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60">
      <p className="font-semibold text-slate-700 dark:text-slate-200">?????????? ????? ? ???????</p>
      <div className="mt-2 space-y-1.5 font-mono text-[11px]">
        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 dark:bg-slate-900">
          <span className="text-slate-400">????????:</span>
          <span className="text-emerald-700 dark:text-emerald-400">{preview.realAddress}</span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 dark:bg-slate-900">
          <span className="text-slate-400">? ???????:</span>
          <span className="text-red-600 dark:text-red-400">{preview.fakeAddress}</span>
        </div>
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
