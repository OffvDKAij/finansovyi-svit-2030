type Props = {
  onAbout: () => void
}

export function Footer({ onAbout }: Props) {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Фінансовий світ 2030
          </p>
          <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
            Всеукраїнський студентський конкурс практичних проєктів EDTOP × Trustee
            Plus. Прототип працює повністю в браузері й не зберігає персональні дані.
          </p>
        </div>
        <button
          type="button"
          onClick={onAbout}
          className="self-start text-sm font-medium text-indigo-600 hover:underline"
        >
          Про проєкт та методологію
        </button>
      </div>
      <div className="border-t border-slate-100 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900/60">
        <p className="mx-auto max-w-6xl text-[11px] leading-5 text-slate-500">
          Дисклеймер: сервіс має виключно освітній та інформаційний характер і не є
          фінансовою, інвестиційною, податковою чи юридичною рекомендацією. Усі графіки
          й ставки — модельні допущення на умовних числах. Цифрові активи несуть ризики
          повної втрати коштів. Не вводьте номери карток, паролі, seed-фрази, телефони
          чи паспортні дані.
        </p>
      </div>
    </footer>
  )
}
