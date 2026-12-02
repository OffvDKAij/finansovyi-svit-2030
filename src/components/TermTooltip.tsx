import { useEffect, useRef, useState } from 'react'

const TERMS: Record<string, string> = {
  стейблкоїн:
    'Цифровий токен, який намагається тримати курс близьким до фіатної валюти (часто до долара). Це не «друкарський верстат»: якість залежить від резервів і правил емітента.',
  фіат:
    'Звичні державні гроші: гривня, долар, євро. Їх приймають за законом, а купівельна спроможність залежить від інфляції й політики.',
  кастодіальний:
    'Сервіс сам зберігає ключі або доступ до коштів. Це зручно, але ви довіряєте компанії. У некастодіальному гаманці ключі зберігаються лише у вас.',
  'seed-фраза':
    'Набір слів, з якого відновлюється криптогаманець. Той, хто має фразу, має доступ до коштів. У цьому застосунку її ніколи не треба вводити.',
  ОВДП:
    'Облігації внутрішньої державної позики України. У навчальній моделі це частина консервативного кошика, а не індивідуальна інвестиційна порада.',
  депег:
    'Ситуація, коли стейблкоїн тимчасово або надовго відхиляється від цільового курсу (наприклад, від 1 $).',
  SWIFT:
    'Міжбанківська система повідомлень для міжнародних переказів. Сама по собі не «переказує долари миттєво»: шлях може йти через банки-кореспонденти.',
}

type Props = {
  term: keyof typeof TERMS
  children: string
}

export function TermTooltip({ term, children }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  const text = TERMS[term]

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        className="rounded-sm border-b border-dashed border-indigo-400 font-medium text-indigo-700 transition-colors hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:bg-indigo-50 dark:text-indigo-300 dark:hover:border-indigo-300 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-200 dark:focus-visible:bg-indigo-950/60"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {children}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-full z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-300 bg-white p-3 text-left text-xs leading-5 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:left-1/2 sm:w-72 sm:-translate-x-1/2"
        >
          {text}
        </span>
      )}
    </span>
  )
}
