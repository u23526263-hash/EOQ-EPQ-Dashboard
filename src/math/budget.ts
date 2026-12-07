import { finitePositive } from './validate'

export interface BudgetItemInput {
  name: string
  D: number
  c: number
}

export interface BudgetItemResult {
  name: string
  D: number
  c: number
  Q: number
  QUnconstrained: number
  averageInventory: number
  inventoryValue: number
  orderingCost: number
  holdingCost: number
  totalCost: number
  ordersPerYear: number
}

export interface BudgetResult {
  ok: boolean
  message?: string
  lambdaRaw: number
  lambda: number
  binding: boolean
  sumSqrt: number
  items: BudgetItemResult[]
  totalValue: number
  unconstrainedValue: number
  totalCost: number
  unconstrainedCost: number
  budget: number
}

const EMPTY: BudgetResult = {
  ok: false,
  lambdaRaw: NaN,
  lambda: NaN,
  binding: false,
  sumSqrt: NaN,
  items: [],
  totalValue: NaN,
  unconstrainedValue: NaN,
  totalCost: NaN,
  unconstrainedCost: NaN,
  budget: NaN,
}

/**
 * Multi-item EOQ with a budget on average inventory value.
 * Q_j* = sqrt(2 K D_j / (c_j (i + λ)))
 * λ = (K / (2 B²)) (Σ sqrt(D_j c_j))² − i
 * λ = 0 when that quantity is negative (the constraint does not bind).
 * K is the same ordering cost for every item. Holding cost of item j is i c_j.
 */
export function multiItemBudget(K: number, carryingRate: number, B: number, items: BudgetItemInput[]): BudgetResult {
  if (!finitePositive(K) || !finitePositive(carryingRate) || !finitePositive(B)) {
    return { ...EMPTY, message: 'K, i and B must all be greater than zero.' }
  }
  if (items.length === 0) return { ...EMPTY, message: 'Add at least one item.' }

  for (const [index, item] of items.entries()) {
    if (!finitePositive(item.D) || !finitePositive(item.c)) {
      const label = item.name.trim() || `Item ${index + 1}`
      return { ...EMPTY, message: `${label} needs demand and unit cost greater than zero.` }
    }
  }

  const sumSqrt = items.reduce((sum, item) => sum + Math.sqrt(item.D * item.c), 0)
  const lambdaRaw = (K / (2 * B * B)) * sumSqrt * sumSqrt - carryingRate
  const binding = lambdaRaw > 1e-10
  const lambda = binding ? lambdaRaw : 0
  const rate = carryingRate + lambda

  const rows: BudgetItemResult[] = items.map((item, index) => {
    const Q = Math.sqrt((2 * K * item.D) / (item.c * rate))
    const QUnconstrained = Math.sqrt((2 * K * item.D) / (item.c * carryingRate))
    const averageInventory = Q / 2
    const inventoryValue = averageInventory * item.c
    const orderingCost = (K * item.D) / Q
    const holdingCost = averageInventory * carryingRate * item.c
    return {
      name: item.name.trim() || `Item ${index + 1}`,
      D: item.D,
      c: item.c,
      Q,
      QUnconstrained,
      averageInventory,
      inventoryValue,
      orderingCost,
      holdingCost,
      totalCost: orderingCost + holdingCost,
      ordersPerYear: item.D / Q,
    }
  })

  const unconstrainedCost = rows.reduce((sum, row) => {
    const ordering = (K * row.D) / row.QUnconstrained
    const holding = (row.QUnconstrained / 2) * carryingRate * row.c
    return sum + ordering + holding
  }, 0)

  return {
    ok: true,
    lambdaRaw,
    lambda,
    binding,
    sumSqrt,
    items: rows,
    totalValue: rows.reduce((sum, row) => sum + row.inventoryValue, 0),
    unconstrainedValue: rows.reduce((sum, row) => sum + (row.QUnconstrained / 2) * row.c, 0),
    totalCost: rows.reduce((sum, row) => sum + row.totalCost, 0),
    unconstrainedCost,
    budget: B,
  }
}
