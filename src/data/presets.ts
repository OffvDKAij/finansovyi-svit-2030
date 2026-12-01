import type { Currency, MacroId } from '../lib/finance'

export type PresetId = 'freelancer' | 'goal' | 'transfer'

export type SimulatorPreset = {
  id: PresetId
  title: string
  description: string
  principal: number
  monthly: number
  months: number
  currency: Currency
  macro: MacroId
  transferHint?: string
}

export const PRESETS: SimulatorPreset[] = [
  {
    id: 'freelancer',
    title: 'Студент-фрилансер',
    description: 'Невеликі регулярні надходження в гривні, горизонт навчання.',
    principal: 25000,
    monthly: 4000,
    months: 24,
    currency: 'UAH',
    macro: 'base',
  },
  {
    id: 'goal',
    title: 'Накопичення на ціль',
    description: 'Подушка + велика покупка за 3 роки.',
    principal: 60000,
    monthly: 3500,
    months: 36,
    currency: 'UAH',
    macro: 'calm',
  },
  {
    id: 'transfer',
    title: 'Міжнародний переказ',
    description: 'Разова доларова сума: акцент на комісіях і курсі, не на «дохідності».',
    principal: 2000,
    monthly: 0,
    months: 12,
    currency: 'USD',
    macro: 'base',
    transferHint:
      'Навчальне порівняння рейок: SWIFT часто забирає 15–50 $ плюс 1–3% у курсі. Цифровий переказ може коштувати менше за долар, але помилка мережі не відкатується. Це не тариф конкретного банку чи біржі.',
  },
]
