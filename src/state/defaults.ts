import type { TimeUnit } from '../math/safety'

export type TabId = 'eoq' | 'epq' | 'backorder' | 'safety' | 'compare' | 'budget'

export interface ItemInput {
  name: string
  D: number
  c: number
}

export interface ModelState {
  tab: TabId
  D: number
  K: number
  h: number
  P: number
  s: number
  L: number
  LUnit: TimeUnit
  daysPerYear: number
  service: number
  sigmaD: number
  sigmaL: number
  currency: string
  useOptimalB: boolean
  b: number
  i: number
  B: number
  items: ItemInput[]
}

export const TABS: { id: TabId; label: string; short: string }[] = [
  { id: 'eoq', label: 'Basic EOQ', short: 'EOQ' },
  { id: 'epq', label: 'Finite capacity', short: 'EPQ' },
  { id: 'backorder', label: 'Backorders', short: 'Backorders' },
  { id: 'safety', label: 'Safety stock', short: 'Safety stock' },
  { id: 'compare', label: 'Compare', short: 'Compare' },
  { id: 'budget', label: 'Budget', short: 'Budget' },
]

export const CURRENCIES = ['R', '$', '€', '£'] as const

const DEFAULT_ITEMS: ItemInput[] = [
  { name: 'Fastener', D: 1000, c: 10 },
  { name: 'Bracket', D: 400, c: 25 },
]

/**
 * Round teaching case: Q* = sqrt(2·50·800 / 2) = 200 exactly,
 * and C(Q*) = sqrt(2·50·800·2) = 400.
 * The two budget items, with K = 50, i = 0.20 and B = 500, land on Q = 50 and Q = 20.
 */
export const DEFAULT_STATE: ModelState = {
  tab: 'eoq',
  D: 800,
  K: 50,
  h: 2,
  P: 3200,
  s: 8,
  L: 14,
  LUnit: 'days',
  daysPerYear: 365,
  service: 0.95,
  sigmaD: 4,
  sigmaL: 0,
  currency: 'R',
  useOptimalB: true,
  b: 40,
  i: 0.2,
  B: 500,
  items: DEFAULT_ITEMS,
}

export function cloneState(state: ModelState = DEFAULT_STATE): ModelState {
  return { ...state, items: state.items.map((item) => ({ ...item })) }
}

export const PRESETS: { id: string; label: string; detail: string; patch: Partial<ModelState> }[] = [
  {
    id: 'round',
    label: 'Q* = 200',
    detail: 'Round EOQ. Ordering cost and holding cost both come out at 200.',
    patch: {
      tab: 'eoq',
      D: 800,
      K: 50,
      h: 2,
      P: 3200,
      s: 8,
      L: 14,
      LUnit: 'days',
      daysPerYear: 365,
      service: 0.95,
      sigmaD: 4,
      sigmaL: 0,
      useOptimalB: true,
      currency: 'R',
    },
  },
  {
    id: 'busy',
    label: '99% service',
    detail: 'A busier item, a 250-day year, and both demand and lead-time variation.',
    patch: {
      tab: 'safety',
      D: 24000,
      K: 180,
      h: 4,
      P: 100000,
      s: 15,
      L: 10,
      LUnit: 'days',
      daysPerYear: 250,
      service: 0.99,
      sigmaD: 25,
      sigmaL: 6,
      useOptimalB: true,
    },
  },
  {
    id: 'budget',
    label: 'Budget binds',
    detail: 'Two items, average inventory value pinned to the budget. λ comes out at 3.8.',
    patch: {
      tab: 'budget',
      K: 50,
      i: 0.2,
      B: 500,
      items: DEFAULT_ITEMS.map((item) => ({ ...item })),
    },
  },
]
