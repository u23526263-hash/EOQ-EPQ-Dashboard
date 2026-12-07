import type { TimeUnit } from '../math/safety'

export type TabId = 'eoq' | 'epq' | 'backorder' | 'safety' | 'compare' | 'budget'

export interface ItemInput {
  id: string
  name: string
  D: number
  c: number
}

let itemIdSeq = 0

/** Stable identity for list keys. Not stored in the shareable URL. */
export function newItemId(): string {
  itemIdSeq += 1
  return `item-${itemIdSeq}`
}

export function createItem(input: { name: string; D: number; c: number; id?: string }): ItemInput {
  return {
    id: input.id ?? newItemId(),
    name: input.name,
    D: input.D,
    c: input.c,
  }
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
  { id: 'item-fastener', name: 'Fastener', D: 1000, c: 10 },
  { id: 'item-bracket', name: 'Bracket', D: 400, c: 25 },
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
  return { ...state, items: state.items.map((item) => createItem(item)) }
}

/** Illustrative municipal chlorine case. Not real plant data. Demand is 100 kg/day, stored as a yearly total. */
export const CHLORINE_EXAMPLE: Partial<ModelState> = {
  tab: 'safety',
  D: 36500,
  K: 2500,
  h: 8,
  P: 200000,
  s: 20,
  L: 2,
  LUnit: 'weeks',
  daysPerYear: 365,
  service: 0.995,
  sigmaD: 35,
  sigmaL: 12,
  currency: 'R',
  useOptimalB: true,
}

export function isChlorineExample(state: ModelState): boolean {
  return (
    state.tab === 'safety' &&
    state.D === CHLORINE_EXAMPLE.D &&
    state.K === CHLORINE_EXAMPLE.K &&
    state.h === CHLORINE_EXAMPLE.h &&
    state.L === CHLORINE_EXAMPLE.L &&
    state.LUnit === CHLORINE_EXAMPLE.LUnit &&
    state.daysPerYear === CHLORINE_EXAMPLE.daysPerYear &&
    state.service === CHLORINE_EXAMPLE.service &&
    state.sigmaD === CHLORINE_EXAMPLE.sigmaD &&
    state.sigmaL === CHLORINE_EXAMPLE.sigmaL &&
    state.currency === CHLORINE_EXAMPLE.currency
  )
}

export const PRESETS: { id: string; label: string; detail: string; patch: Partial<ModelState> }[] = [
  {
    id: 'chlorine',
    label: 'Water treatment: chlorine',
    detail:
      'Illustrative example, not real municipal data. About 100 kg of chlorine a day, a two-week delivery, and a 99.5% service level.',
    patch: { ...CHLORINE_EXAMPLE },
  },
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
      items: DEFAULT_ITEMS.map((item) => createItem(item)),
    },
  },
]
