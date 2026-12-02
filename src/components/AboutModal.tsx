import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { SourceLinks } from './SourceLinks'

type Props = {
  open: boolean
  onClose: () => void
}

export function AboutModal({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButtonRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (!first || !last) {
        event.preventDefault()
        dialogRef.current.focus()
      } else if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previousFocusRef.current?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 p-0 sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        ref={dialogRef}
        tabIndex={-1}
        className="max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900 sm:rounded-3xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Про проєкт · EDTOP × Trustee Plus
            </p>
            <h2 id="about-title" className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              Про проєкт та методологію
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Закрити"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mx-auto max-w-[72ch] space-y-6 text-sm leading-6 text-slate-600 dark:text-slate-300">
          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Проблема</h3>
            <p className="mt-1">
              У студентів і молодих фахівців фінансові знання часто фрагментарні:
              інфляція «невидима», комісії міжнародних переказів з’являються постфактум,
              а цифрове шахрайство маскується під гранти, підтримку бірж і «гарантовану
              дохідність». Ціна помилки в стейблкоїнах і гаманцях вища, бо транзакція
              зазвичай невідворотна.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Рішення</h3>
            <p className="mt-1">
              Єдиний освітньо-практичний вебнавігатор без реєстрації й без збору
              персональних даних. Користувач обирає життєву задачу, порівнює фіат і
              цифрові інструменти 2030, проганяє модельні сценарії та тренує антифрод
              рефлекси.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Аудиторія</h3>
            <p className="mt-1">
              Студенти, фрилансери й молоді спеціалісти, які вже отримують перші
              доходи в гривні або валюті й стикаються з банками, картками, P2P та
              криптосервісами.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Як користуватися сервісом</h3>
            <ol className="mt-2 grid gap-2 sm:grid-cols-2">
              <li className="border-l-2 border-indigo-600 pl-3">
                <span className="font-semibold text-slate-900 dark:text-slate-100">01 · Навігатор</span>
                <span className="block text-xs">Почніть із життєвої фінансової задачі.</span>
              </li>
              <li className="border-l-2 border-indigo-600 pl-3">
                <span className="font-semibold text-slate-900 dark:text-slate-100">02 · Симулятор</span>
                <span className="block text-xs">Порівняйте інфляцію, внески й цифрові комісії.</span>
              </li>
              <li className="border-l-2 border-indigo-600 pl-3">
                <span className="font-semibold text-slate-900 dark:text-slate-100">03 · Фінансовий щит</span>
                <span className="block text-xs">Розберіть маніпуляції та потренуйте перевірку.</span>
              </li>
              <li className="border-l-2 border-indigo-600 pl-3">
                <span className="font-semibold text-slate-900 dark:text-slate-100">04 · Пульс 2030</span>
                <span className="block text-xs">Відрізніть фактичний контекст від сценарних гіпотез.</span>
              </li>
            </ol>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Як працюють моделі</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>
                Накопичення: місячне компаундування{' '}
                <span className="font-mono text-xs">Vₜ₊₁ = Vₜ·(1 + r/12) + C</span>.
              </li>
              <li>
                Порівняння в цінах на початок моделі: початковий внесок додається одразу, а
                кожен наступний внесок перераховується з урахуванням інфляції від місяця
                внесення до базового періоду:{' '}
                <span className="font-mono text-xs">
                  C_real = C₀ + Σ Cₘ / (1 + i)^(m/12)
                </span>
                .
              </li>
              <li>
                Реальна купівельна спроможність:{' '}
                <span className="font-mono text-xs">R = V / (1 + i)ⁿ</span>, де{' '}
                <span className="font-mono text-xs">n</span> вимірюється в роках.
              </li>
              <li>
                Стейблкоїни в гривневому обліку: спрощена ПКС-модель{' '}
                <span className="font-mono text-xs">
                  (1 + usdYield − комісійний дрейф)·(1 + i_UAH − i_USD) − 1
                </span>
                .
              </li>
              <li>
                Профіль задає частки консервативного кошика, доларового шару та волатильної
                частки. Її модельна дохідність дорівнює ставці консервативного кошика плюс
                сценарна премія, яка в стресі може бути від’ємною. Разовий депег-шок
                застосовується до доларового шару пропорційно його частці. Модель не
                відтворює випадкових ринкових коливань, тому порядок профілів на короткому
                горизонті не є гарантією результату.
              </li>
              <li>
                Міні-стрес-тест порівнює портфель у тих самих цінах: тимчасова інфляція
                +8 в.п. річних (до 18 місяців), пауза внесків до 6 місяців (або весь
                горизонт, якщо він коротший) або цифрові
                комісії +4 в.п. із модельним зниженням дохідності на 2 в.п. Фактори можна
                комбінувати; це навчальні умови, не прогноз.
              </li>
              <li>
                Ставки й інфляція: навчальні пресети, а не прогноз НБУ, ФРС чи будь-якого
                емітента. Реальні дані не оновлюються автоматично. Джерела та дату редакції
                вказано нижче. Індекс безпеки в тренажері дорівнює частці правильних відповідей.
              </li>
            </ul>
            <SourceLinks group="financial" defaultOpen />
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Приватність (Zero Sensitive Data)</h3>
            <p className="mt-1">
              Немає бекенду, облікових записів чи аналітики ідентифікації. Введений текст і
              параметри розрахунків обробляються на 100% локально в браузері та нікуди не
              надсилаються сервісом. Налаштування теми зберігається в localStorage. Сторінка
              завантажує статичні файли з GitHub Pages; хостинг може отримувати стандартні
              технічні дані запиту, наприклад IP-адресу та відомості про браузер.
              Використовуються системні шрифти пристрою. Не вводьте картки, телефони,
              паспорти чи seed-фрази.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Технології та роль ШІ</h3>
            <p className="mt-1">
              Стек прототипу: React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide
              Icons. Розгортання: статичний хостинг (Vercel / Netlify / GitHub Pages) без
              сервера. Генеративний ШІ використовувався як асистент для генерації
              прототипу інтерфейсу та структурування навчальних сценаріїв; архітектура
              модулів, формули симулятора, логіка антифрод-квізу й перевірка приватності
              спроєктовані автором спеціально для конкурсу «Фінансовий світ 2030».
            </p>
          </section>
          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Джерела для трендів і безпеки</h3>
            <p className="mb-3 mt-1">
              Матеріали описують фактичний контекст; сценарії до 2030 року є авторськими
              гіпотезами, а не підтвердженим прогнозом.
            </p>
            <SourceLinks group="trends" defaultOpen showNote={false} />
          </section>
        </div>
      </div>
    </div>
  )
}
