import { cloneState, createItem, DEFAULT_STATE, type ItemInput, type ModelState, type TabId, TABS } from './defaults'
import type { TimeUnit } from '../math/safety'

const UNITS: TimeUnit[] = ['days', 'weeks', 'years']
const TAB_IDS = new Set<string>(TABS.map((tab) => tab.id))

function num(value: number): string {
  if (!Number.isFinite(value)) return '0'
  return String(Number(value.toFixed(8)))
}

function readNum(params: URLSearchParams, key: string, fallback: number): number {
  const raw = params.get(key)
  if (raw == null || raw.trim() === '') return fallback
  const value = Number(raw)
  return Number.isFinite(value) ? value : fallback
}

function cleanName(name: string): string {
  return name.replace(/[;~]/g, '').trim().slice(0, 40)
}

function encodeItems(items: ItemInput[]): string {
  return items.map((item) => `${cleanName(item.name)}~${num(item.D)}~${num(item.c)}`).join(';')
}

function decodeItems(raw: string | null): ItemInput[] {
  const fallback = cloneState().items
  if (!raw) return fallback
  const parsed: ItemInput[] = []
  for (const row of raw.split(';')) {
    if (!row) continue
    const [name, demand, cost] = row.split('~')
    const D = Number(demand)
    const c = Number(cost)
    if (!Number.isFinite(D) || !Number.isFinite(c)) continue
    // Names may be blank (cleared in the editor). Ids are assigned fresh so
    // older links that only stored name~D~c keep working.
    parsed.push(createItem({ name: cleanName(name ?? ''), D, c }))
    if (parsed.length === 12) break
  }
  return parsed.length > 0 ? parsed : fallback
}

export function serializeState(state: ModelState): string {
  const params = new URLSearchParams()
  params.set('tab', state.tab)
  params.set('D', num(state.D))
  params.set('K', num(state.K))
  params.set('h', num(state.h))
  params.set('P', num(state.P))
  params.set('s', num(state.s))
  params.set('L', num(state.L))
  params.set('LUnit', state.LUnit)
  params.set('days', num(state.daysPerYear))
  params.set('service', num(state.service))
  params.set('sigmaD', num(state.sigmaD))
  params.set('sigmaL', num(state.sigmaL))
  params.set('currency', state.currency.trim().slice(0, 3) || 'R')
  params.set('optimalB', state.useOptimalB ? '1' : '0')
  params.set('b', num(state.b))
  params.set('i', num(state.i))
  params.set('B', num(state.B))
  params.set('items', encodeItems(state.items))
  return params.toString()
}

export function parseState(search: string): ModelState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const base = cloneState()
  if ([...params.keys()].length === 0) return base

  const tab = params.get('tab')
  const unit = params.get('LUnit')
  const currency = params.get('currency')

  return {
    tab: tab && TAB_IDS.has(tab) ? (tab as TabId) : base.tab,
    D: readNum(params, 'D', base.D),
    K: readNum(params, 'K', base.K),
    h: readNum(params, 'h', base.h),
    P: readNum(params, 'P', base.P),
    s: readNum(params, 's', base.s),
    L: readNum(params, 'L', base.L),
    LUnit: unit && UNITS.includes(unit as TimeUnit) ? (unit as TimeUnit) : base.LUnit,
    daysPerYear: readNum(params, 'days', base.daysPerYear),
    service: readNum(params, 'service', base.service),
    sigmaD: readNum(params, 'sigmaD', base.sigmaD),
    sigmaL: readNum(params, 'sigmaL', base.sigmaL),
    currency: currency ? currency.trim().slice(0, 3) || 'R' : base.currency,
    useOptimalB: params.get('optimalB') == null ? base.useOptimalB : params.get('optimalB') === '1',
    b: readNum(params, 'b', base.b),
    i: readNum(params, 'i', base.i),
    B: readNum(params, 'B', base.B),
    items: params.get('items') == null ? base.items : decodeItems(params.get('items')),
  }
}

export function stateFromDefaults(): ModelState {
  return cloneState(DEFAULT_STATE)
}
