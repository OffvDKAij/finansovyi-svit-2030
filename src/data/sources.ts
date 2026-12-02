export type SourceGroup = 'financial' | 'trends'

export type ProjectSource = {
  title: string
  url: string
  purpose: string
}

export const SOURCE_REVIEW_DATE = '02.12.2026'

export const PROJECT_SOURCES: Record<SourceGroup, ProjectSource[]> = {
  financial: [
    {
      title: 'Держстат України — основні показники та індекс споживчих цін',
      url: 'https://stat.gov.ua/uk/publications/osnovni-pokaznyky',
      purpose: 'Офіційне джерело статистики інфляції в Україні.',
    },
    {
      title: 'Міністерство фінансів України — ОВДП',
      url: 'https://mof.gov.ua/uk/ovdp',
      purpose: 'Офіційна інформація про державні облігації.',
    },
    {
      title: 'U.S. Bureau of Labor Statistics — Consumer Price Index',
      url: 'https://www.bls.gov/cpi/',
      purpose: 'Офіційний індекс споживчих цін США.',
    },
  ],
  trends: [
    {
      title: 'EUR-Lex — Регламент ЄС 2023/1114 (MiCA)',
      url: 'https://eur-lex.europa.eu/eli/reg/2023/1114/oj',
      purpose: 'Первинний текст регламенту ЄС щодо ринків криптоактивів.',
    },
    {
      title: 'FATF — Virtual Assets and Virtual Asset Service Providers',
      url: 'https://www.fatf-gafi.org/en/topics/virtual-assets.html',
      purpose: 'Матеріали FATF про віртуальні активи та Travel Rule.',
    },
    {
      title: 'CISA — Recognize and Report Phishing',
      url: 'https://www.cisa.gov/secure-our-world/recognize-and-report-phishing',
      purpose: 'Практичні рекомендації з розпізнавання фішингу.',
    },
  ],
}
