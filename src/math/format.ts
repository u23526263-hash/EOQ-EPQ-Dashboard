/** Thousands grouped with a narrow space. Trailing zeros after the decimal are dropped. */
export function formatNum(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—'
  const negative = value < 0
  const fixed = Math.abs(value).toFixed(digits)
  const [intPart, frac] = fixed.split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F')
  const body = frac && /[1-9]/.test(frac) ? `${grouped}.${frac.replace(/0+$/, '')}` : grouped
  return negative ? `−${body}` : body
}

/** Compact display for an input that is not being edited. */
export function tidy(value: number): string {
  if (!Number.isFinite(value)) return ''
  const abs = Math.abs(value)
  const digits = abs >= 1000 ? 2 : abs >= 100 ? 3 : abs >= 1 ? 4 : 6
  return String(Number(value.toFixed(digits)))
}

export function formatMoney(currency: string, value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—'
  const mark = currency.trim() || 'R'
  return `${mark}\u00A0${formatNum(value, digits)}`
}

export function formatTick(value: number): string {
  if (!Number.isFinite(value)) return ''
  const abs = Math.abs(value)
  if (abs >= 10000) {
    const scaled = value / 1000
    return `${formatNum(scaled, abs >= 100000 ? 0 : 1)}k`
  }
  if (abs >= 100) return formatNum(value, 0)
  if (abs >= 10) return formatNum(value, 1)
  return formatNum(value, 2)
}
