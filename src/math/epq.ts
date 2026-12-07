import type { CostParts } from './eoq'
import { finitePositive } from './validate'

export interface EpqResult {
  ok: boolean
  message?: string
  Q: number
  C: number
  t: number
  ordersPerYear: number
  maxInventory: number
  ordering: number
  holding: number
  productionTime: number
}

const EMPTY: EpqResult = {
  ok: false,
  Q: NaN,
  C: NaN,
  t: NaN,
  ordersPerYear: NaN,
  maxInventory: NaN,
  ordering: NaN,
  holding: NaN,
  productionTime: NaN,
}

/**
 * Finite production rate. Q* = sqrt(2KD/h) * sqrt(P/(P-D)),
 * C(Q*) = sqrt(2KDh) * sqrt((P-D)/P). Requires P > D.
 */
export function epq(D: number, K: number, h: number, P: number): EpqResult {
  if (!finitePositive(D) || !finitePositive(K) || !finitePositive(h) || !finitePositive(P)) {
    return { ...EMPTY, message: 'D, K, h and P must all be greater than zero.' }
  }
  if (P <= D) {
    return { ...EMPTY, message: 'Production rate P must be greater than demand D.' }
  }

  const basicQ = Math.sqrt((2 * K * D) / h)
  const Q = basicQ * Math.sqrt(P / (P - D))
  const C = Math.sqrt(2 * K * D * h) * Math.sqrt((P - D) / P)
  const maxInventory = (Q * (P - D)) / P
  const ordering = (K * D) / Q
  const holding = (maxInventory / 2) * h

  return {
    ok: true,
    Q,
    C,
    t: Q / D,
    ordersPerYear: D / Q,
    maxInventory,
    ordering,
    holding,
    productionTime: Q / P,
  }
}

export function epqCost(Q: number, D: number, K: number, h: number, P: number): CostParts | null {
  if (!finitePositive(Q) || !finitePositive(D) || !finitePositive(K) || !finitePositive(h) || !finitePositive(P)) {
    return null
  }
  if (P <= D) return null
  const ordering = (K * D) / Q
  const holding = ((P - D) / (2 * P)) * Q * h
  return { ordering, holding, shortage: 0, total: ordering + holding }
}
