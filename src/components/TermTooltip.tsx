import { useEffect, useRef, useState } from 'react'

const TERMS: Record<string, string> = {
  стейблкоїн:
    'Цифровий токен, який намагається тримати курс близьким до фіатної валюти (часто до долара). Це не «друкарський верстат»: якість залежить від резервів і правил емітента.',
  фіат:
    'Звичні державні гроші: гривня, долар, євро. Їх приймають за законом, а купівельна спроможність залежить від інфляції й політики.',
  кастодіальний:
    'Сервіс сам зберігає ключі/доступ до коштів. Зручно, але ви довіряєте компанії. Некастодіальний гаманець — ключі лише у вас.',
  'seed-фраза':
    'Набір слів, з якого відновлюється криптогаманець. Хто має фразу — той має гроші. У цьому застосунку її ніколи не треба вводити.',
  ОВДП:
    'Облігації внутрішньої державної позики України. У навчальній моделі — частина консервативного кошика, не індивідуальна інвестиційна порада.',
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
        className="cursor-pointer border-b border-dashed border-indigo-400 font-medium text-indigo-700 hover:text-indigo-600 dark:text-indigo-300 dark:hover:text-indigo-200"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {children}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-full z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-3 text-left text-xs leading-5 text-slate-600 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:left-1/2 sm:w-72 sm:-translate-x-1/2"
        >
          {text}
        </span>
      )}
    </span>
  )
}

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <p
      className={`rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100/90 ${
        compact ? 'text-[11px] leading-4' : 'text-xs leading-5'
      }`}
    >
      Освітня модель, а не фінансова чи інвестиційна рекомендація. Розрахунки —
      локальні симуляції на умовних числах. Не вводьте номери карток, паролі,
      seed-фрази чи персональні дані.
    </p>
  )
}
