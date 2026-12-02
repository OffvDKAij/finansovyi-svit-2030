import { Lock } from 'lucide-react'

type Props = {
  onAbout: () => void
}

export function Footer({ onAbout }: Props) {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-start sm:justify-between sm:px-6 lg:px-8">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Фінансовий світ 2030
            </p>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <Lock size={11} />
              Розрахунки локально
            </span>
          </div>
          <p className="mt-1.5 max-w-xl text-xs leading-5 text-slate-500">
            Всеукраїнський студентський конкурс практичних проєктів EDTOP × Trustee
            Plus. Введені дані й розрахунки обробляються локально та не надсилаються
            сервісом на сервер. Для оформлення використовуються системні шрифти; GitHub
            Pages завантажує статичні ресурси й може отримувати стандартні технічні дані
            запиту.
          </p>
        </div>
        <button
          type="button"
          onClick={onAbout}
          className="self-start text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Про проєкт та методологію
        </button>
      </div>
      <div className="border-t border-slate-100 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900/60 sm:px-6 lg:px-8">
        <p className="mx-auto w-full max-w-[72ch] text-[11px] leading-5 text-slate-500">
          Дисклеймер: сервіс має виключно освітній та інформаційний характер і не є
          фінансовою, інвестиційною, податковою чи юридичною рекомендацією. Усі графіки
          й ставки є модельними допущеннями на умовних числах. Цифрові активи несуть ризики
          повної втрати коштів. Не вводьте номери карток, паролі, seed-фрази, телефони
          чи паспортні дані.
        </p>
      </div>
    </footer>
  )
}