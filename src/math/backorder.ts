import type { CostParts } from './eoq'
import { finiteNonNegative, finitePositive } from './validate'

export interface BackorderResult {
  ok: boolean
  message?: string
  Q: number
  C: number
  b: number
  t: number
  shortageTime: number
  ordersPerYear: number
  maxInventory: number
  ordering: number
  holding: number
  shortage: number
}

const EMPTY: BackorderResult = {
  ok: false,
  Q: NaN,
  C: NaN,
  b: NaN,
  t: NaN,
  shortageTime: NaN,
  ordersPerYear: NaN,
  maxInventory: NaN,
  ordering: NaN,
  holding: NaN,
  shortage: NaN,
}

/**
 * Planned backorders.
 * Q* = sqrt(2KD/h) * sqrt((h+s)/s)
 * C(Q*) = sqrt(2KDh) * sqrt(s/(h+s))
 * b* = Q* h/(h+s)
 * t_s = t* h/(h+s)
 */
export function backorder(D: number, K: number, h: number, s: number): BackorderResult {
  if (!finitePositive(D) || !finitePositive(K) || !finitePositive(h) || !finitePositive(s)) {
    return { ...EMPTY, message: 'D, K, h and s must all be greater than zero.' }
  }

  const basicQ = Math.sqrt((2 * K * D) / h)
  const Q = basicQ * Math.sqrt((h + s) / s)
  const C = Math.sqrt(2 * K * D * h) * Math.sqrt(s / (h + s))
  const b = (Q * h) / (h + s)
  const parts = backorderCost(Q, b, D, K, h, s)
  if (!parts) return { ...EMPTY, message: 'Could not evaluate the backorder cost.' }

  return {
    ok: true,
    Q,
    C,
    b,
    t: Q / D,
    shortageTime: (Q / D) * (h / (h + s)),
    ordersPerYear: D / Q,
    maxInventory: Q - b,
    ordering: parts.ordering,
    holding: parts.holding,
    shortage: parts.shortage,
  }
}

/** Best backorder for a chosen order quantity: b(Q) = Q h / (h + s). */
export function optimalBackorder(Q: number, h: number, s: number): number {
  if (!finitePositive(Q) || !finitePositive(h) || !finitePositive(s)) return NaN
  return (Q * h) / (h + s)
}

/** C(Q) = KD/Q + ((Q-b)^2 / (2Q)) h + (b^2 / (2Q)) s. Requires 0 ≤ b ≤ Q. */
export function backorderCost(
  Q: number,
  b: number,
  D: number,
  K: number,
  h: number,
  s: number,
): CostParts | null {
  if (!finitePositive(Q) || !finitePositive(D) || !finitePositive(K) || !finitePositive(h) || !finitePositive(s)) {
    return null
  }
  if (!finiteNonNegative(b) || b > Q) return null
  const ordering = (K * D) / Q
  const holding = (((Q - b) ** 2) / (2 * Q)) * h
  const shortage = ((b ** 2) / (2 * Q)) * s
  return { ordering, holding, shortage, total: ordering + holding + shortage }
}
