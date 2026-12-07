/** Presentation colours only. They are not used by the lot-sizing maths. */
export const COLOR = {
  ordering: '#b7c4d6',
  holding: '#8b939e',
  shortage: '#d5dbe3',
  total: '#ffffff',
  marker: '#ffffff',
  eoq: '#ffffff',
  epq: '#b7c4d6',
  backorder: '#8b939e',
  inventory: '#ffffff',
  rop: '#b7c4d6',
  ss: '#8b939e',
  zero: '#5e656e',
  free: '#8b939e',
} as const

export const CHART_CHROME = {
  grid: '#2f2f2f',
  axis: '#6d737c',
  tick: '#9aa1aa',
  font: 'Barlow, "Avenir Next", "Segoe UI", sans-serif',
  dot: '#000000',
  tip: '#000000',
} as const
