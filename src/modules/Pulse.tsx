import { useState } from 'react'
import { SourceLinks } from '../components/SourceLinks'
import { Disclaimer } from '../components/TermTooltip'
import { ERAS, PULSE_TRACKS, type Era } from '../data/pulse'

export function Pulse() {
  const [era, setEra] = useState<Era>(2026)
  const [technical, setTechnical] = useState(false)
  const progressPct = era === 2015 ? 0 : era === 2026 ? 50 : 100
  const eraStatus =
    era === 2015
      ? 'Історичний контекст'
      : era === 2026
        ? 'Контекст і джерела станом на 2026'
        : 'Сценарна гіпотеза, не прогноз'

  return (
    <div className="mx-auto min-w-0 max-w-6xl px-4 py-10 pb-16">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Пульс 2030</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
        Еволюція грошей: платежі, зберігання цінності, регулювання та роль ШІ. Це навчальна
        карта трендів, а не прогноз курсів.
      </p>
      <div className="mt-4 max-w-3xl space-y-3">
        <p className="text-xs leading-5 text-slate-500">
          Матеріали про 2015–2026 роки описують загальний контекст; твердження про 2030 рік —
          сценарні гіпотези автора, а не підтверджені прогнози чи рекомендації.
        </p>
        <SourceLinks group="trends" />
      </div>
      <div className="mt-4 inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
        <button type="button" onClick={() => setTechnical(false)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${technical ? 'text-slate-500' : 'bg-indigo-600 text-white'}`}>Простою мовою</button>
        <button type="button" onClick={() => setTechnical(true)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${technical ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>Технічно</button>
      </div>

      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
          <span>2015</span>
          <span>2026</span>
          <span>2030</span>
        </div>
        <div className="relative mt-4">
          <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-slate-200 dark:bg-slate-700" />
          <div
            className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
          <div className="relative flex justify-between">
            {ERAS.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setEra(year)}
                aria-label={`Показати ${year} рік`}
                className={`relative z-10 flex h-10 min-w-10 items-center justify-center rounded-full px-2.5 text-xs font-bold transition ${
                  era === year
                    ? 'tabular bg-indigo-700 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-indigo-300 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-600'
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-4 text-center text-sm font-medium text-slate-700 dark:text-slate-200">
          Зараз на шкалі: <span className="text-indigo-600 dark:text-indigo-400">{era}</span>
        </p>
        <p
          className={`mt-2 text-center text-xs font-semibold ${
            era === 2030
              ? 'text-amber-800 dark:text-amber-300'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {eraStatus}
        </p>
      </div>

      <div className="mt-6 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        {PULSE_TRACKS.map((track) => {
          const point = track.points[era]
          return (
            <article
              key={track.id}
              className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                {track.title}
              </p>
              <p className="mt-1 text-xs text-slate-500">{track.blurb}</p>
              <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                {point.headline}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {point.text}
              </p>
              {technical && (
                <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-5 text-indigo-950 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-100">
                  {track.id === 'payments' && 'Travel Rule пов’язує дані відправника й отримувача з комплаєнсом; мережі мають узгоджувати актив, мережу та фінальний рахунок.'}
                  {track.id === 'custody' && 'Self-custody переносить контроль ключів на користувача. Гібридні гаманці поєднують некастодіальні ключі, recovery-механізми й ліміти доступу.'}
                  {track.id === 'regulation' && 'MiCA задає вимоги до емісії та резервів стейблкоїнів у ЄС; ZK-доведення дозволяють підтвердити факт (наприклад, вік) без передачі зайвих даних.'}
                  {track.id === 'ai' && 'Проактивний антифрод використовує сигнали домену, транзакції та зв’язків контрагентів. ШІ може оцінити ризик, але остаточно підтверджує людині.'}
                </div>
              )}
              <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] text-slate-500">
                {ERAS.map((year) => (
                  <button
                    key={year}
                    type="button"
                    onClick={() => setEra(year)}
                    className={`rounded-lg p-2 text-left transition ${
                      year === era
                        ? 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-100 dark:ring-indigo-800'
                        : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="tabular block font-semibold">{year}</span>
                    <span className="mt-1 block leading-4">{track.points[year].headline}</span>
                  </button>
                ))}
              </div>
            </article>
          )
        })}
      </div>
      <div className="mt-6">
        <Disclaimer />
      </div>
    </div>
  )
}
