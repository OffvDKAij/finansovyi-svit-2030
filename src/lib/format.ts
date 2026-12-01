export function formatMoney(value: number, currency: 'UAH' | 'USD'): string {
  const abs = Math.abs(value)
  const formatted = new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: abs >= 1000 ? 0 : 2,
    maximumFractionDigits: abs >= 1000 ? 0 : 2,
  }).format(value)
  return currency === 'UAH' ? `${formatted} ₴` : `${formatted} $`
}

export function formatPct(value: number, digits = 1): string {
  return `${new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)}%`
}

export function formatMonths(months: number): string {
  const years = Math.floor(months / 12)
  const rest = months % 12
  if (years === 0) return `${months} міс.`
  if (rest === 0) {
    if (years === 1) return '1 рік'
    if (years < 5) return `${years} роки`
    return `${years} років`
  }
  return `${years} р. ${rest} міс.`
}
