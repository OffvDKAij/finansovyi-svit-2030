import { Compass, LineChart, Menu, Moon, Shield, Sparkles, Sun, X } from 'lucide-react'
import { useState } from 'react'
import type { View } from '../types'

const NAV: { id: View; label: string; icon: typeof Compass }[] = [
  { id: 'home', label: '?????????', icon: Compass },
  { id: 'simulator', label: '?????????', icon: LineChart },
  { id: 'shield', label: '?????????? ???', icon: Shield },
  { id: 'pulse', label: '????? 2030', icon: Sparkles },
]

type Props = {
  view: View
  onView: (view: View) => void
  dark: boolean
  onToggleTheme: () => void
  onAbout: () => void
}

function BrandShield() {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 shadow-xs">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M12 3.5l6.5 2.6v4.9c0 4.2-2.7 7-6.5 8.4-3.8-1.4-6.5-4.2-6.5-8.4V6.1L12 3.5z"
          fill="#FFFFFF"
        />
        <path
          d="M9.6 11.7l1.6 1.6 3.2-3.4"
          stroke="#10B981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

export function Header({ view, onView, dark, onToggleTheme, onAbout }: Props) {
  const [open, setOpen] = useState(false)

  const go = (id: View) => {
    onView(id)
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <button type="button" onClick={() => go('home')} className="flex items-center gap-2.5 text-left">
          <BrandShield />
          <span>
            <span className="block text-sm font-bold leading-4 text-slate-900 dark:text-white">
              ?????????? ????
            </span>
            <span className="text-[11px] font-medium text-slate-500">EDTOP ? Trustee Plus</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50/80 p-1 md:flex dark:border-slate-800 dark:bg-slate-900/80">
          {NAV.map((item) => {
            const Icon = item.icon
            const active = view === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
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
            className="hidden rounded-full border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:inline"
          >
            ??? ??????
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-full border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={dark ? '????????? ?????? ????' : '????????? ????? ????'}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            className="rounded-full border border-slate-200 p-2 md:hidden dark:border-slate-700"
            onClick={() => setOpen((v) => !v)}
            aria-label="????"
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
              ??? ?????? ?? ???????????
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
