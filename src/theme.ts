/** Presentation colours only. They are not used by the lot-sizing maths. */
export const COLOR = {
  ordering: '#FFB81C',
  holding: '#d5dbe3',
  shortage: '#E03C31',
  total: '#007749',
  marker: '#007749',
  eoq: '#007749',
  epq: '#FFB81C',
  backorder: '#d5dbe3',
  inventory: '#007749',
  rop: '#FFB81C',
  ss: '#d5dbe3',
  zero: '#6d737c',
  free: '#FFB81C',
} as const

export const CHART_CHROME = {
  grid: '#2f2f2f',
  axis: '#6d737c',
  tick: '#9aa1aa',
  font: 'Barlow, "Avenir Next", "Segoe UI", sans-serif',
  dot: '#ffffff',
  tip: '#000000',
  label: '#FFB81C',
} as const
