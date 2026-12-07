/** Evenly spaced axis ticks that stay in order and include zero when the series crosses it. */
export function inventoryAxis(min: number, max: number): { domain: [number, number]; ticks: number[] } {
  const lo = Math.min(min, 0, max)
  const hi = Math.max(min, 0, max)
  const span = Math.max(hi - lo, 1e-6)
  const rough = span / 4
  const pow = 10 ** Math.floor(Math.log10(rough))
  const fraction = rough / pow
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  const step = nice * pow
  const start = Math.floor((min >= -1e-9 ? 0 : lo) / step) * step
  let end = Math.ceil(hi / step) * step
  if (end <= hi + step * 0.02) end += step
  const count = Math.max(1, Math.round((end - start) / step))
  const ticks = Array.from({ length: count + 1 }, (_, index) => Number((start + index * step).toFixed(8)))
  const visible = min >= -1e-9 ? ticks.filter((tick) => tick >= -1e-9) : ticks
  const safe = visible.length >= 2 ? visible : [0, end || step]
  return { domain: [safe[0], safe[safe.length - 1]], ticks: safe }
}
