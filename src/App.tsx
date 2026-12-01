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
  const raw = window.location.hash.replace('#', '') as View
  return VIEWS.includes(raw) ? raw : 'home'
}

export default function App() {
  const [view, setView] = useState<View>(parseHash)
  const [about, setAbout] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('fs2030-theme') === 'dark')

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

  return (
    <div className="flex min-h-svh flex-col bg-slate-50 text-slate-900 dark:bg-[#0B1220] dark:text-slate-100">
      <Header
        view={view}
        onView={onView}
        dark={dark}
        onToggleTheme={() => setDark((v) => !v)}
        onAbout={() => setAbout(true)}
      />
      <main key={view} className="animate-view flex-1">
        {view === 'home' && <Navigator onView={onView} />}
        {view === 'simulator' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-slate-500">
                Завантаження симулятора…
              </div>
            }
          >
            <Simulator />
          </Suspense>
        )}
        {view === 'shield' && <Shield />}
        {view === 'pulse' && <Pulse />}
      </main>
      <Footer onAbout={() => setAbout(true)} />
      <AboutModal open={about} onClose={() => setAbout(false)} />
    </div>
  )
}
