import { finiteNonNegative, finitePositive } from './validate'

export interface CostParts {
  ordering: number
  holding: number
  shortage: number
  total: number
}

export interface EoqResult {
  ok: boolean
  message?: string
  Q: number
  C: number
  t: number
  ordersPerYear: number
  maxInventory: number
  ordering: number
  holding: number
}

const EMPTY: EoqResult = {
  ok: false,
  Q: NaN,
  C: NaN,
  t: NaN,
  ordersPerYear: NaN,
  maxInventory: NaN,
  ordering: NaN,
  holding: NaN,
}

/** C(Q) = KD/Q + (Q/2)h, Q* = sqrt(2KD/h), C(Q*) = sqrt(2KDh). */
export function eoq(D: number, K: number, h: number): EoqResult {
  if (!finitePositive(D) || !finitePositive(K) || !finitePositive(h)) {
    return { ...EMPTY, message: 'D, K and h must all be greater than zero.' }
  }

  const Q = Math.sqrt((2 * K * D) / h)
  const C = Math.sqrt(2 * K * D * h)
  const ordering = (K * D) / Q
  const holding = (Q / 2) * h

  return {
    ok: true,
    Q,
    C,
    t: Q / D,
    ordersPerYear: D / Q,
    maxInventory: Q,
    ordering,
    holding,
  }
}

export function eoqCost(Q: number, D: number, K: number, h: number): CostParts | null {
  if (!finitePositive(Q) || !finitePositive(D) || !finitePositive(K) || !finitePositive(h)) return null
  const ordering = (K * D) / Q
  const holding = (Q / 2) * h
  return { ordering, holding, shortage: 0, total: ordering + holding }
}

/**
 * Effective lead time L_eff = L mod t*.
 * A remainder that is only floating-point noise away from 0 or from a full cycle is returned as 0.
 */
export function cycleRemainder(leadTime: number, cycle: number): number {
  if (!finiteNonNegative(leadTime) || !finitePositive(cycle)) return NaN
  const remainder = leadTime % cycle
  const scale = Math.max(cycle, leadTime, 1)
  if (!Number.isFinite(remainder)) return NaN
  if (remainder <= 1e-9 * scale || cycle - remainder <= 1e-9 * scale) return 0
  return remainder
}
