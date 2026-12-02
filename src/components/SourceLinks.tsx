import { PROJECT_SOURCES, SOURCE_REVIEW_DATE, type SourceGroup } from '../data/sources'

type Props = {
  group: SourceGroup
  defaultOpen?: boolean
  showNote?: boolean
}

export function SourceLinks({ group, defaultOpen = false, showNote = true }: Props) {
  const title = group === 'financial' ? 'Фінансові джерела' : 'Джерела про тренди та безпеку'

  return (
    <details
      open={defaultOpen}
      className="rounded-2xl border border-slate-200 bg-white/70 p-4 text-xs dark:border-slate-700 dark:bg-slate-900/60"
    >
      <summary className="cursor-pointer font-semibold text-slate-800 dark:text-slate-100">
        {title} · редакція {SOURCE_REVIEW_DATE}
      </summary>
      {showNote && (
        <p className="mt-2 max-w-[72ch] leading-5 text-slate-500">
          Список відредаговано {SOURCE_REVIEW_DATE}; статистичні дані актуальні за датою
          публікації на сайті першоджерела. Ставки та комісії в симуляторі є навчальними
          модельними припущеннями, а не поточними тарифами чи прогнозом. Сценарії 2030 року
          є гіпотезами, не передбаченнями.
        </p>
      )}
      <ul className="mt-3 space-y-2">
        {PROJECT_SOURCES[group].map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-500 dark:text-indigo-300"
            >
              {source.title}
            </a>
            <span className="ml-1 text-slate-500">{source.purpose}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
