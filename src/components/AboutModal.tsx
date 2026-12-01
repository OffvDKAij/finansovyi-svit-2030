import { X } from 'lucide-react'
import { useEffect } from 'react'

type Props = {
  open: boolean
  onClose: () => void
}

export function AboutModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        className="max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:rounded-3xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Для журі · EDTOP × Trustee Plus
            </p>
            <h2 id="about-title" className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              Про проєкт та методологію
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Закрити"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 text-sm leading-6 text-slate-600 dark:text-slate-300">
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
            <h3 className="font-semibold text-slate-900 dark:text-white">Як працюють моделі</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>
                Накопичення: місячне компаундування{' '}
                <span className="font-mono text-xs">Vₜ₊₁ = Vₜ·(1 + r/12) + C</span>.
              </li>
              <li>
                Реальна купівельна спроможність:{' '}
                <span className="font-mono text-xs">R = V / (1 + i)ⁿ</span>, де{' '}
                <span className="font-mono text-xs">n</span> — роки.
              </li>
              <li>
                Стейблкоїни в гривневому обліку: спрощена ПКС-модель{' '}
                <span className="font-mono text-xs">
                  (1 + usdYield − комісійний дрейф)·(1 + i_UAH − i_USD) − 1
                </span>
                .
              </li>
              <li>
                Портфель: 40% консервативний кошик, 40% доларовий шар, 20% вища
                волатильність. У стресі додається разовий шок депегу.
              </li>
              <li>
                Ставки й інфляція — навчальні пресети, не прогноз НБУ, ФРС чи будь-якого
                емітента. Індекс безпеки в тренажері = частка правильних відповідей.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Приватність (Zero Sensitive Data)</h3>
            <p className="mt-1">
              Немає бекенду, облікових записів і аналітики ідентифікації. Усі числа
              лишаються в браузері. Сервіс свідомо не запитує картки, телефони, паспорти
              чи seed-фрази.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white">Технології та роль ШІ</h3>
            <p className="mt-1">
              Стек прототипу: React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide
              Icons. Деплой — статичний хостинг (Vercel / Netlify / GitHub Pages) без
              сервера. Генеративний ШІ використовувався як асистент для генерації
              прототипу інтерфейсу та структурування навчальних сценаріїв; архітектура
              модулів, формули симулятора, логіка антифрод-квізу й перевірка приватності
              спроєктовані автором спеціально для конкурсу «Фінансовий світ 2030».
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
