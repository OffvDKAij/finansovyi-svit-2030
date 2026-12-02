import { AlertTriangle, Check, CheckCircle2, Copy, RotateCcw, XCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Disclaimer } from '../components/TermTooltip'
import { HYGIENE_CHECKLIST, QUESTIONS } from '../data/quiz'
import { analyzeScamText } from '../lib/scamScanner'

type TabId = 'quiz' | 'scanner' | 'spot'

const EXAMPLES = [
  { label: 'Грант із таймером', text: 'Терміново підтвердіть seed-фразу за посиланням, щоб отримати гарантовану виплату гранту за 20 хвилин.' },
  { label: 'Підміна домену', text: 'Увійдіть у гаманець через wal1et-secure.app і перейдіть за посиланням для підтвердження.' },
  { label: 'Безпечне повідомлення', text: 'Для оновлення реквізитів зв’яжіться за перевіреним номером і зробіть тестовий переказ.' },
]

export function Shield() {
  const [tab, setTab] = useState<TabId>('quiz')
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Модуль 3 · Антифрод</p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">Фінансовий щит</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Розпізнавайте шахрайські сценарії до натискання кнопки, підпису або переказу.</p>
        </div>
        <div className="flex border-b border-slate-300 dark:border-slate-700">
          {([['quiz', 'Квіз'], ['scanner', 'Сканер тексту'], ['spot', 'Spot the Fake']] as [TabId, string][]).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`border-b-2 px-3 py-2 text-xs font-semibold ${tab === id ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300' : 'border-transparent text-slate-600 dark:text-slate-300'}`}>{label}</button>
          ))}
        </div>
      </div>
      <p className="mt-4 border-l-2 border-amber-500 pl-3 text-xs leading-5 text-slate-600 dark:text-slate-300">
        Звертайте увагу на прийоми впливу: штучну терміновість і дефіцит, запити кодів,
        seed-фраз та інших конфіденційних даних.
      </p>
      {tab === 'quiz' && <Quiz />}
      {tab === 'scanner' && <ScamScanner />}
      {tab === 'spot' && <SpotTheFake />}
      <div className="mt-8"><Disclaimer compact /></div>
    </div>
  )
}

function Quiz() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [results, setResults] = useState<Record<string, boolean>>({})
  const [done, setDone] = useState(false)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const question = QUESTIONS[index]
  const score = useMemo(() => Object.values(results).filter(Boolean).length, [results])
  const pct = Math.round((score / QUESTIONS.length) * 100)
  const selected = question.options.find((item) => item.id === picked)

  const choose = (id: string) => {
    if (picked) return
    setPicked(id)
    const correct = question.options.find((item) => item.id === id)?.correct ?? false
    setResults((prev) => ({ ...prev, [question.id]: correct }))
  }
  const next = () => {
    if (index === QUESTIONS.length - 1) { setDone(true); return }
    setIndex((value) => value + 1)
    setPicked(null)
  }
  const reset = () => {
    setIndex(0); setPicked(null); setResults({}); setDone(false); setChecked({})
  }
  const copyChecklist = async () => {
    const text = HYGIENE_CHECKLIST.map((item, i) => `${checked[i] ? '✓' : '□'} ${item}`).join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('error')
    }
    window.setTimeout(() => setCopyStatus('idle'), 2500)
  }

  if (done) {
    const level = pct >= 85 ? 'Високий рівень' : pct >= 60 ? 'Добрий старт' : 'Потрібна практика'
    return (
      <div className="mt-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="tabular text-6xl font-extrabold text-indigo-600">{pct}%</p>
          <p className="mt-2 font-semibold text-slate-900 dark:text-white">{level}</p>
          <p className="mt-2 text-sm text-slate-500">Правильних відповідей: {score} з {QUESTIONS.length}</p>
          <button type="button" onClick={reset} className="mt-5 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"><RotateCcw size={16} /> Пройти ще раз</button>
        </section>
        <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold text-slate-900 dark:text-white">Чек-лист цифрової гігієни</h2>
            <button type="button" onClick={() => void copyChecklist()} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">{copyStatus === 'copied' ? <Check size={14} /> : <Copy size={14} />} {copyStatus === 'copied' ? 'Скопійовано' : copyStatus === 'error' ? 'Не вдалося скопіювати' : 'Копіювати'}</button>
          </div>
          <p role="status" aria-live="polite" className="mt-2 min-h-4 text-xs text-slate-500">
            {copyStatus === 'error' ? 'Браузер заблокував доступ до буфера обміну. Перевірте дозволи сайту.' : copyStatus === 'copied' ? 'Чек-лист скопійовано.' : ''}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {HYGIENE_CHECKLIST.map((item, i) => (
              <label key={item} className="flex cursor-pointer items-start gap-2 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/70">
                <input type="checkbox" checked={Boolean(checked[i])} onChange={() => setChecked((prev) => ({ ...prev, [i]: !prev[i] }))} />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </section>
      </div>
    )
  }

  return (
    <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <p className="tabular text-xs text-slate-500">Ситуація {index + 1} з {QUESTIONS.length}</p>
      <p className="mt-3 border-l-2 border-amber-500 pl-3 text-xs font-semibold text-amber-800 dark:text-amber-300">
        Прийом впливу: {question.manipulation}
      </p>
      <p className="mt-3 text-sm font-semibold text-indigo-700 dark:text-indigo-300">{question.situation}</p>
      <p className="mt-4 font-bold text-slate-900 dark:text-white">{question.prompt}</p>
      <div className="mt-3 space-y-2">
        {question.options.map((option) => {
          const selectedOption = option.id === picked
          let cls = 'w-full rounded-2xl border border-slate-200 px-4 py-3 text-left text-sm hover:border-indigo-300 dark:border-slate-700'
          if (picked) cls = option.correct
            ? 'w-full rounded-2xl border border-emerald-500 bg-emerald-50 px-4 py-3 text-left text-sm dark:bg-emerald-950/30'
            : selectedOption
              ? 'w-full rounded-2xl border border-red-400 bg-red-50 px-4 py-3 text-left text-sm dark:bg-red-950/30'
              : 'w-full rounded-2xl border border-slate-200 px-4 py-3 text-left text-sm opacity-60 dark:border-slate-800'
          return (
            <button key={option.id} type="button" disabled={Boolean(picked)} onClick={() => choose(option.id)} className={cls}>
              {option.correct && picked ? <CheckCircle2 className="mr-2 inline h-4 w-4 text-emerald-600" /> : selectedOption ? <XCircle className="mr-2 inline h-4 w-4 text-red-600" /> : null}{option.text}
            </button>
          )
        })}
      </div>
      {picked && (
        <div className="mt-5 space-y-3">
          <Callout title="Чому це небезпечно" tone={selected?.correct ? 'ok' : 'bad'}>{question.why}</Callout>
          <div className="border-l-2 border-amber-500 bg-amber-50/70 p-4 text-sm dark:bg-amber-950/20">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
              Пауза перед дією · 3 перевірки
            </p>
            <ol className="mt-2 grid gap-1 text-xs leading-5 text-slate-700 dark:text-slate-200 sm:grid-cols-3">
              <li><span className="font-semibold">1. Джерело.</span> Відкрийте офіційний канал самостійно.</li>
              <li><span className="font-semibold">2. Адреса.</span> Перевірте повний домен, мережу й реквізити.</li>
              <li><span className="font-semibold">3. Запит.</span> Не передавайте секрети, коди чи гроші під тиском.</li>
            </ol>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
              Якщо повідомлення створює терміновість або страх — зупиніться й звірте його іншим каналом.
            </p>
          </div>
          <Callout title="Розпізнай за 5 секунд" tone="info">{question.fiveSeconds}</Callout>
          <ol className="list-decimal space-y-1 rounded-2xl bg-slate-50 py-3 pl-8 pr-4 text-sm text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">{question.action.map((step) => <li key={step}>{step}</li>)}</ol>
          <button type="button" onClick={next} className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white">{index === QUESTIONS.length - 1 ? 'Показати результат' : 'Далі'}</button>
        </div>
      )}
    </article>
  )
}

function ScamScanner() {
  const [text, setText] = useState(EXAMPLES[0].text)
  const analysis = useMemo(() => analyzeScamText(text), [text])
  const riskTone = analysis.risk >= 70
    ? 'text-red-600'
    : analysis.risk >= 35
      ? 'text-amber-600'
      : 'text-indigo-600'
  return (
    <section className="mt-6 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">{EXAMPLES.map((item) => <button key={item.label} type="button" onClick={() => setText(item.text)} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">{item.label}</button>)}</div>
        <label className="mt-4 block"><span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Вставте текст листа або повідомлення</span><textarea value={text} onChange={(event) => setText(event.target.value)} rows={7} className="mt-2 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-950" /></label>
      </div>
      <aside className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Індикатор ризику</p>
        <p className={`tabular mt-2 text-5xl font-extrabold ${riskTone}`}>{analysis.risk}/100</p>
        <div
          role="meter"
          aria-label="Індикатор збігів ризику"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={analysis.risk}
          className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        >
          <div className={`h-full ${analysis.risk >= 70 ? 'bg-red-500' : analysis.risk >= 35 ? 'bg-amber-500' : 'bg-indigo-500'}`} style={{ width: `${analysis.risk}%` }} />
        </div>
        <p className="mt-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
          {analysis.risk >= 70 ? 'Виявлено критичні або численні маркери.' : analysis.risk >= 35 ? 'Є маркери, які варто перевірити.' : 'Базових маркерів мало або не знайдено.'}
        </p>
        <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
          {analysis.flags.length ? analysis.flags.map((flag) => (
            <li key={flag.id} className="flex gap-2">
              <AlertTriangle size={14} className={`shrink-0 ${flag.severity === 'critical' ? 'text-red-600' : 'text-amber-600'}`} />
              <span>{flag.label}</span>
            </li>
          )) : <li>Автоматичний пошук не виявив збігів.</li>}
        </ul>
        <p role="note" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
          Це навчальна перевірка лише базових текстових маркерів, а не оцінка ймовірності шахрайства. Зелений/низький результат не гарантує безпеку: перевіряйте джерело, адресу, контекст і запити на переказ окремим каналом.
        </p>
      </aside>
    </section>
  )
}

function SpotTheFake() {
  const [round, setRound] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [seconds, setSeconds] = useState(5)
  const [untimed, setUntimed] = useState(false)
  const rounds = [
    { real: '0x7aF9...891c...3e1B', fake: '0x7aF9...89Ic...3e1B', explanation: 'Середина адреси містить підміну символу' },
    { real: 'trusteeplus.com', fake: 'trustee-pIus.com', explanation: 'У домені підмінено літеру на схожий символ' },
  ]
  const current = rounds[round]
  useEffect(() => {
    if (answered || untimed) return
    const timer = window.setTimeout(() => {
      if (seconds <= 1) {
        setSeconds(0)
        setAnswered(true)
        setSelectedIndex(-1)
      } else {
        setSeconds(seconds - 1)
      }
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [answered, seconds, untimed])
  const chooseSpot = (index: number) => {
    setSelectedIndex(index)
    setAnswered(true)
  }
  const restartRound = () => {
    setAnswered(false)
    setSelectedIndex(null)
    setSeconds(5)
  }
  const nextRound = () => {
    restartRound()
    setRound((value) => (value + 1) % rounds.length)
  }
  const toggleUntimed = () => {
    setUntimed((value) => !value)
    restartRound()
  }
  return (
    <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-xs font-semibold text-indigo-600">Раунд {round + 1} з {rounds.length}</p>
        <button type="button" aria-pressed={untimed} onClick={toggleUntimed} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${untimed ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'}`}>
          {untimed ? 'Режим без таймера: увімкнено' : 'Режим без таймера'}
        </button>
      </div>
      <div className="mt-1 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{untimed ? 'Знайдіть підміну у своєму темпі' : 'Знайдіть підміну за 5 секунд'}</h2>
        {untimed ? (
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">Ваш темп</span>
        ) : (
          <span role="timer" aria-live="off" className={`rounded-full px-3 py-1 text-sm font-bold tabular-nums ${seconds <= 2 ? 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
            0:{String(seconds).padStart(2, '0')}
          </span>
        )}
      </div>
      <p className="mt-4 border-l-2 border-amber-500 pl-3 text-xs leading-5 text-slate-600 dark:text-slate-300">
        Перевіряйте, хто створює терміновість, чим обґрунтовує дефіцит і чи просить
        конфіденційні дані.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[current.real, current.fake].map((value, index) => (
          <button key={value} type="button" disabled={answered} onClick={() => chooseSpot(index)} className={`rounded-2xl border p-5 font-mono text-sm ${
            answered && index === 1
              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30'
              : answered && index === selectedIndex
                ? 'border-red-400 bg-red-50 text-red-900 dark:bg-red-950/30'
                : 'border-slate-200 dark:border-slate-700'
          }`}>
            {value}
            {answered && index === 1 && <span className="mt-2 block font-sans text-xs font-semibold">Підміна: {current.explanation}</span>}
            {answered && index === selectedIndex && index !== 1 && <span className="mt-2 block font-sans text-xs font-semibold">Це справжня/контрольна пара; підміну показано праворуч.</span>}
          </button>
        ))}
      </div>
      {answered && selectedIndex === -1 && (
        <p className="mt-3 text-sm font-semibold text-amber-700 dark:text-amber-300">Час вичерпано. Підміна була праворуч.</p>
      )}
      {answered && <button type="button" onClick={nextRound} className="mt-5 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white">Наступний раунд</button>}
    </section>
  )
}

function Callout({ title, children, tone }: { title: string; children: string; tone: 'ok' | 'bad' | 'info' }) {
  const cls = tone === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100' : tone === 'bad' ? 'border-red-200 bg-red-50 text-red-950 dark:border-red-900 dark:bg-red-950/30 dark:text-red-100' : 'border-indigo-200 bg-indigo-50 text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-100'
  return <div className={`rounded-2xl border p-4 text-sm ${cls}`}><p className="text-xs font-semibold uppercase tracking-wide opacity-70">{title}</p><p className="mt-1 leading-6">{children}</p></div>
}
