import { backorderCost, optimalBackorder } from '../math/backorder'
import { epqCost } from '../math/epq'
import { eoqCost, type CostParts } from '../math/eoq'

export interface XY {
  t: number
  I: number
}

export interface Polyline {
  points: XY[]
  dashed: boolean
}

export interface CostPoint {
  Q: number
  ordering: number
  holding: number
  shortage: number
  total: number
}

export interface ComparePoint {
  Q: number
  eoq: number | null
  epq: number | null
  backorder: number | null
}

/** Geometric samples, dense where ordering cost is steep, plus any starred quantities inside the window. */
export function costGrid(min: number, max: number, count = 72, include: number[] = []): number[] {
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  if (!(lo > 0) || !(hi > lo)) return []
  const values: number[] = []
  const steps = Math.max(2, count)
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1)
    values.push(lo * (hi / lo) ** t)
  }
  for (const q of include) {
    if (q >= lo && q <= hi) values.push(q)
  }
  values.sort((a, b) => a - b)
  return values
}

export function compareWindow(qEoq: number, qEpq: number | null, qBackorder: number): { min: number; max: number; epqMarked: boolean } {
  const anchors = [qEoq, qBackorder].filter((q) => q > 0)
  const epqMarked = qEpq != null && qEpq > 0 && qEpq <= Math.min(...anchors) * 5
  if (epqMarked && qEpq != null) anchors.push(qEpq)
  const low = Math.min(...anchors)
  const high = Math.max(...anchors)
  return { min: low * 0.15, max: high * 2.8, epqMarked }
}

function toPoint(Q: number, parts: CostParts | null): CostPoint | null {
  if (!parts || !Number.isFinite(parts.total)) return null
  return { Q, ...parts }
}

export function sampleEoq(D: number, K: number, h: number, qStar: number): CostPoint[] {
  return costGrid(qStar * 0.12, qStar * 3.4, 72, [qStar])
    .map((Q) => toPoint(Q, eoqCost(Q, D, K, h)))
    .filter((point): point is CostPoint => point != null)
}

export function sampleEpq(D: number, K: number, h: number, P: number, qStar: number): CostPoint[] {
  return costGrid(qStar * 0.12, qStar * 3.4, 72, [qStar])
    .map((Q) => toPoint(Q, epqCost(Q, D, K, h, P)))
    .filter((point): point is CostPoint => point != null)
}

export function sampleBackorder(
  D: number,
  K: number,
  h: number,
  s: number,
  qStar: number,
  fixedB: number | null,
): CostPoint[] {
  const floor = fixedB != null && fixedB > 0 ? fixedB : 0
  const min = Math.max(qStar * 0.12, floor > 0 ? floor * 1.02 : qStar * 0.12)
  const max = Math.max(qStar * 3.4, floor * 4, min * 1.5)
  return costGrid(min, max, 80, [qStar])
    .map((Q) => {
      const b = fixedB == null ? optimalBackorder(Q, h, s) : fixedB
      return toPoint(Q, backorderCost(Q, b, D, K, h, s))
    })
    .filter((point): point is CostPoint => point != null)
}

export function sampleCompare(
  D: number,
  K: number,
  h: number,
  P: number,
  s: number,
  qEoq: number,
  qEpq: number | null,
  qBackorder: number,
): { points: ComparePoint[]; epqMarked: boolean } {
  const window = compareWindow(qEoq, qEpq, qBackorder)
  const include = [qEoq, qBackorder, window.epqMarked && qEpq != null ? qEpq : NaN].filter((q) => q > 0)
  const points = costGrid(window.min, window.max, 90, include).map((Q) => {
    const eoq = eoqCost(Q, D, K, h)
    const finite = epqCost(Q, D, K, h, P)
    const b = optimalBackorder(Q, h, s)
    const planned = backorderCost(Q, b, D, K, h, s)
    return {
      Q,
      eoq: eoq?.total ?? null,
      epq: finite?.total ?? null,
      backorder: planned?.total ?? null,
    }
  })
  return { points, epqMarked: window.epqMarked }
}

export function eoqInventory(Q: number, tYears: number, daysPerYear: number, cycles = 3): Polyline[] {
  const tDays = tYears * daysPerYear
  const lines: Polyline[] = []
  for (let c = 0; c < cycles; c += 1) {
    const t0 = c * tDays
    const t1 = (c + 1) * tDays
    lines.push({ points: [{ t: t0, I: Q }, { t: t1, I: 0 }], dashed: false })
    lines.push({ points: [{ t: t1, I: 0 }, { t: t1, I: Q }], dashed: true })
  }
  return lines
}

export function epqInventory(Q: number, D: number, P: number, daysPerYear: number, cycles = 3): Polyline[] {
  const tDays = (Q / D) * daysPerYear
  const pDays = (Q / P) * daysPerYear
  const peak = (Q * (P - D)) / P
  const lines: Polyline[] = []
  for (let c = 0; c < cycles; c += 1) {
    const t0 = c * tDays
    lines.push({
      dashed: false,
      points: [
        { t: t0, I: 0 },
        { t: t0 + pDays, I: peak },
        { t: t0 + tDays, I: 0 },
      ],
    })
  }
  return lines
}

export function backorderInventory(Q: number, b: number, D: number, daysPerYear: number, cycles = 3): Polyline[] {
  const tDays = (Q / D) * daysPerYear
  const stockDays = ((Q - b) / D) * daysPerYear
  const peak = Q - b
  const lines: Polyline[] = []
  for (let c = 0; c < cycles; c += 1) {
    const t0 = c * tDays
    lines.push({
      dashed: false,
      points: [
        { t: t0, I: peak },
        { t: t0 + stockDays, I: 0 },
        { t: t0 + tDays, I: -b },
      ],
    })
    lines.push({
      dashed: true,
      points: [
        { t: t0 + tDays, I: -b },
        { t: t0 + tDays, I: peak },
      ],
    })
  }
  return lines
}

export function safetyInventory(Q: number, SS: number, tYears: number, daysPerYear: number, cycles = 3): Polyline[] {
  const tDays = tYears * daysPerYear
  const lines: Polyline[] = []
  for (let c = 0; c < cycles; c += 1) {
    const t0 = c * tDays
    const t1 = (c + 1) * tDays
    lines.push({ points: [{ t: t0, I: Q + SS }, { t: t1, I: SS }], dashed: false })
    lines.push({ points: [{ t: t1, I: SS }, { t: t1, I: Q + SS }], dashed: true })
  }
  return lines
}

export function reorderMarkers(
  RoP: number,
  tYears: number,
  lEffYears: number,
  daysPerYear: number,
  cycles = 3,
): XY[] {
  const tDays = tYears * daysPerYear
  const leadDays = lEffYears * daysPerYear
  const markers: XY[] = []
  for (let c = 0; c < cycles; c += 1) {
    const t1 = (c + 1) * tDays
    markers.push({ t: t1 - leadDays, I: RoP })
  }
  return markers
}
