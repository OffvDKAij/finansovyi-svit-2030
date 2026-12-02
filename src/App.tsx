import { Suspense, lazy, useEffect, useState } from 'react'
import { AboutModal } from './components/AboutModal'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Navigator } from './modules/Navigator'
import { Pulse } from './modules/Pulse'
import { Shield } from './modules/Shield'
import type { View } from './types'

const Simulator = lazy(() =>
  import('./modules/Simulator').then((m) => ({ default: m.Simulator })),
)

const VIEWS: View[] = ['home', 'simulator', 'shield', 'pulse']

function parseHash(): View {
  const raw = window.location.hash.replace('#', '').split('?')[0] as View
  return VIEWS.includes(raw) ? raw : 'home'
}

export default function App() {
  const [view, setView] = useState<View>(parseHash)
  const [about, setAbout] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('fs2030-theme') === 'dark')
  const [tourStep, setTourStep] = useState<number | null>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('fs2030-theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const onHash = () => setView(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const onView = (next: View) => {
    setView(next)
    const hash = next === 'home' ? '' : next
    if (window.location.hash.replace('#', '') !== hash) {
      window.location.hash = hash
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openDemoScenario = () => {
    window.location.hash =
      'simulator?p=25000&m=4000&t=24&c=UAH&s=base&profile=balanced&st=i,p,c'
    setView('simulator')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-[#FAF8F5] text-slate-900 dark:bg-[#0E1116] dark:text-slate-100">
      <Header
        view={view}
        onView={onView}
        dark={dark}
        onToggleTheme={() => setDark((v) => !v)}
        onAbout={() => setAbout(true)}
      />
      <main key={view} className="animate-view min-w-0 flex-1">
        {view === 'home' && (
          <Navigator
            onView={onView}
            onTour={() => setTourStep(0)}
            onDemoScenario={openDemoScenario}
          />
        )}
        {view === 'simulator' && (
          <Suspense
            fallback={
              <div className="mx-auto w-full max-w-[1440px] px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
                Завантаження симулятора…
              </div>
            }
          >
            <Simulator onView={onView} />
          </Suspense>
        )}
        {view === 'shield' && <Shield />}
        {view === 'pulse' && <Pulse />}
      </main>
      <Footer onAbout={() => setAbout(true)} />
      <AboutModal open={about} onClose={() => setAbout(false)} />
      {tourStep !== null && (
        <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-indigo-200 bg-white p-5 dark:border-indigo-800 dark:bg-slate-900" role="dialog" aria-label="Як користуватися сервісом">
          <p className="tabular text-xs font-bold uppercase tracking-wider text-indigo-600">Як користуватися сервісом · 2–3 хв · {tourStep + 1}/4</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {[
              'Почніть із життєвої фінансової задачі · 30 с',
              'Змініть припущення та порівняйте купівельну спроможність · 60 с',
              'Розберіть прийом маніпуляції в антифрод-тренажері · 45 с',
              'Перевірте методологію, джерела й обмеження · 30 с',
            ][tourStep]}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {[
              'Подивіться, для кого створено проєкт і з якої проблеми він починається.',
              'Відкрийте демо-сценарій або змініть припущення; цифри є моделлю, а не прогнозом.',
              'Знайдіть терміновість, підміну чи запит секрету та виберіть безпечну дію.',
              'У розділі «Про проєкт» є формули, джерела, обмеження та описано роль генеративного ШІ.',
            ][tourStep]}
          </p>
          <div className="mt-4 flex justify-between gap-2">
            <button type="button" onClick={() => setTourStep(null)} className="rounded-full px-3 py-2 text-sm font-semibold text-slate-500">Закрити</button>
            <button
              type="button"
              onClick={() => {
                if (tourStep === 3) {
                  setTourStep(null)
                  setAbout(true)
                  return
                }
                if (tourStep === 1) {
                  openDemoScenario()
                } else {
                  const nextView: View[] = ['home', 'simulator', 'shield', 'pulse']
                  onView(nextView[tourStep])
                }
                setTourStep((value) => (value === null ? null : value + 1))
              }}
              className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Далі
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
