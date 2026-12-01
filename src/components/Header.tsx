import { Compass, LineChart, Menu, Moon, Shield, Sparkles, Sun, X } from 'lucide-react'
import { useState } from 'react'
import type { View } from '../types'

const NAV: { id: View; label: string; icon: typeof Compass }[] = [
  { id: 'home', label: 'Навігатор', icon: Compass },
  { id: 'simulator', label: 'Симулятор', icon: LineChart },
  { id: 'shield', label: 'Фінансовий щит', icon: Shield },
  { id: 'pulse', label: 'Пульс 2030', icon: Sparkles },
]

type Props = {
  view: View
  onView: (view: View) => void
  dark: boolean
  onToggleTheme: () => void
  onAbout: () => void
}

export function Header({ view, onView, dark, onToggleTheme, onAbout }: Props) {
  const [open, setOpen] = useState(false)

  const go = (id: View) => {
    onView(id)
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <button type="button" onClick={() => go('home')} className="flex items-center gap-2 text-left">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
            30
          </span>
          <span>
            <span className="block text-sm font-bold leading-4 text-slate-900 dark:text-white">
              Фінансовий світ
            </span>
            <span className="text-[11px] text-slate-500">EDTOP × Trustee Plus</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const Icon = item.icon
            const active = view === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={14} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAbout}
            className="hidden rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:inline"
          >
            Про проєкт
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-full border border-slate-200 p-2 text-slate-600 dark:border-slate-700 dark:text-slate-300"
            aria-label={dark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            className="rounded-full border border-slate-200 p-2 md:hidden dark:border-slate-700"
            onClick={() => setOpen((v) => !v)}
            aria-label="Меню"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 px-4 py-3 md:hidden dark:border-slate-800">
          <div className="grid gap-1">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`rounded-xl px-3 py-2 text-left text-sm font-medium ${
                  view === item.id
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onAbout()
              }}
              className="rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Про проєкт та методологію
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
