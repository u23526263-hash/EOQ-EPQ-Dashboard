import { describe, expect, it } from 'vitest'
import { backorder, backorderCost } from './backorder'
import { multiItemBudget } from './budget'
import { cycleRemainder, eoq, eoqCost } from './eoq'
import { epq, epqCost } from './epq'
import { formatNum } from './format'
import { normsInv } from './normal'
import { demandPerUnit, fromYears, safetyStock, sigmaScale, toYears } from './safety'

const D = 800
const K = 50
const h = 2

describe('basic EOQ', () => {
  it('matches the round hand calculation Q* = 200 and C(Q*) = 400', () => {
    const result = eoq(D, K, h)
    expect(result.ok).toBe(true)
    expect(result.Q).toBeCloseTo(200, 8)
    expect(result.C).toBeCloseTo(400, 8)
    expect(result.t).toBeCloseTo(0.25, 8)
    expect(result.ordersPerYear).toBeCloseTo(4, 8)
    expect(result.maxInventory).toBeCloseTo(200, 8)
    // At Q*, ordering cost equals holding cost. Each is KD/Q* = 50·800/200 = 200.
    expect(result.ordering).toBeCloseTo(200, 8)
    expect(result.holding).toBeCloseTo(200, 8)
    expect(result.C).toBeCloseTo(result.ordering + result.holding, 8)
  })

  it('evaluates a non-optimal lot: Q = 100 costs 500', () => {
    const parts = eoqCost(100, D, K, h)
    expect(parts).not.toBeNull()
    expect(parts!.ordering).toBeCloseTo(400, 8)
    expect(parts!.holding).toBeCloseTo(100, 8)
    expect(parts!.total).toBeCloseTo(500, 8)
    expect(parts!.total).toBeGreaterThan(eoq(D, K, h).C)
  })

  it('rejects a non-positive input', () => {
    expect(eoq(0, K, h).ok).toBe(false)
    expect(eoq(D, -1, h).ok).toBe(false)
    expect(eoqCost(0, D, K, h)).toBeNull()
  })
})

describe('effective lead time', () => {
  it('folds L back into a single cycle', () => {
    expect(cycleRemainder(0.3, 0.25)).toBeCloseTo(0.05, 8)
    expect(cycleRemainder(0.1, 0.25)).toBeCloseTo(0.1, 8)
    expect(cycleRemainder(0.4, 0.25)).toBeCloseTo(0.15, 8)
  })

  it('returns 0 when L is a whole number of cycles', () => {
    expect(cycleRemainder(0.25, 0.25)).toBe(0)
    expect(cycleRemainder(0.5, 0.25)).toBe(0)
    expect(cycleRemainder(0, 0.25)).toBe(0)
  })

  it('rejects a non-positive cycle or a negative lead time', () => {
    expect(cycleRemainder(-0.1, 0.25)).toBeNaN()
    expect(cycleRemainder(0.1, 0)).toBeNaN()
  })
})

describe('EPQ', () => {
  const P = 3200

  it('scales the basic EOQ by the finite-rate factors', () => {
    const result = epq(D, K, h, P)
    expect(result.ok).toBe(true)
    expect(result.Q).toBeCloseTo(200 * Math.sqrt(P / (P - D)), 8)
    expect(result.Q).toBeCloseTo(200 * Math.sqrt(4 / 3), 8)
    expect(result.C).toBeCloseTo(400 * Math.sqrt((P - D) / P), 8)
    expect(result.C).toBeCloseTo(200 * Math.sqrt(3), 8)
    expect(result.maxInventory).toBeCloseTo(100 * Math.sqrt(3), 8)
    expect(result.t).toBeCloseTo(result.Q / D, 8)
    expect(result.productionTime).toBeCloseTo(result.Q / P, 8)
    // Ordering cost equals holding cost at Q*.
    expect(result.ordering).toBeCloseTo(result.holding, 6)
    expect(result.C).toBeCloseTo(result.ordering + result.holding, 6)
  })

  it('is cheaper than the basic EOQ and refuses P ≤ D', () => {
    const finite = epq(D, K, h, P)
    const basic = eoq(D, K, h)
    expect(finite.C).toBeLessThan(basic.C)
    expect(finite.Q).toBeGreaterThan(basic.Q)
    expect(epq(D, K, h, D).ok).toBe(false)
    expect(epq(D, K, h, D - 1).ok).toBe(false)
    expect(epqCost(100, D, K, h, D)).toBeNull()
  })

  it('uses the average-inventory holding term', () => {
    const Q = 300
    const parts = epqCost(Q, D, K, h, P)
    const ordering = (K * D) / Q
    const holding = ((P - D) / (2 * P)) * Q * h
    expect(parts!.ordering).toBeCloseTo(ordering, 8)
    expect(parts!.holding).toBeCloseTo(holding, 8)
    expect(parts!.total).toBeCloseTo(ordering + holding, 8)
  })
})

describe('backorders', () => {
  const s = 8

  it('matches the closed forms, including b* and t_s', () => {
    const result = backorder(D, K, h, s)
    const Q = 100 * Math.sqrt(5)
    expect(result.ok).toBe(true)
    expect(result.Q).toBeCloseTo(Q, 8)
    expect(result.Q).toBeCloseTo(200 * Math.sqrt((h + s) / s), 8)
    expect(result.C).toBeCloseTo(160 * Math.sqrt(5), 6)
    expect(result.C).toBeCloseTo(400 * Math.sqrt(s / (h + s)), 8)
    expect(result.b).toBeCloseTo(20 * Math.sqrt(5), 8)
    expect(result.b).toBeCloseTo((result.Q * h) / (h + s), 8)
    expect(result.maxInventory).toBeCloseTo(result.Q - result.b, 8)
    expect(result.shortageTime).toBeCloseTo(result.t * (h / (h + s)), 8)
    expect(result.ordering).toBeCloseTo(result.holding + result.shortage, 6)
    expect(result.holding).toBeCloseTo(64 * Math.sqrt(5), 6)
    expect(result.shortage).toBeCloseTo(16 * Math.sqrt(5), 6)
  })

  it('costs less than the basic EOQ and more than a neighbouring lot', () => {
    const result = backorder(D, K, h, s)
    expect(result.C).toBeLessThan(eoq(D, K, h).C)
    const low = backorderCost(result.Q * 0.8, result.b * 0.8, D, K, h, s)
    const high = backorderCost(result.Q * 1.2, result.b * 1.2, D, K, h, s)
    expect(low!.total).toBeGreaterThan(result.C - 1e-6)
    expect(high!.total).toBeGreaterThan(result.C - 1e-6)
  })

  it('collapses to the basic EOQ when the backorder is fixed at zero', () => {
    const Q = 200
    const planned = backorderCost(Q, 0, D, K, h, s)
    const basic = eoqCost(Q, D, K, h)
    expect(planned!.total).toBeCloseTo(basic!.total, 8)
    expect(planned!.holding).toBeCloseTo(basic!.holding, 8)
    expect(planned!.shortage).toBeCloseTo(0, 8)
  })

  it('refuses a backorder larger than the lot', () => {
    expect(backorderCost(100, 120, D, K, h, s)).toBeNull()
    expect(backorder(D, K, h, 0).ok).toBe(false)
  })
})

describe('standard normal quantile', () => {
  it('reproduces the course-sheet values to three decimals', () => {
    expect(Number(normsInv(0.9).toFixed(3))).toBe(1.282)
    expect(Number(normsInv(0.95).toFixed(3))).toBe(1.645)
    expect(Number(normsInv(0.99).toFixed(3))).toBe(2.326)
  })

  it('matches published quantiles more tightly', () => {
    expect(normsInv(0.5)).toBeCloseTo(0, 8)
    expect(normsInv(0.9)).toBeCloseTo(1.28155156554, 6)
    expect(normsInv(0.95)).toBeCloseTo(1.64485362695, 6)
    expect(normsInv(0.975)).toBeCloseTo(1.95996398454, 6)
    expect(normsInv(0.99)).toBeCloseTo(2.32634787404, 6)
    expect(normsInv(0.995)).toBeCloseTo(2.57582930355, 5)
  })

  it('is odd around one half and undefined outside (0, 1)', () => {
    expect(normsInv(0.05)).toBeCloseTo(-normsInv(0.95), 6)
    expect(normsInv(0)).toBeNaN()
    expect(normsInv(1)).toBeNaN()
  })
})

describe('safety stock and reorder point', () => {
  it('uses σ = √(σ_D² + σ_L²), SS = z σ √L and RoP = d L_eff + SS', () => {
    const result = safetyStock({
      D,
      K,
      h,
      L: 0.3,
      LUnit: 'years',
      daysPerYear: 365,
      service: 0.95,
      sigmaD: 3,
      sigmaL: 4,
    })
    expect(result.ok).toBe(true)
    expect(result.eoq.t).toBeCloseTo(0.25, 8)
    expect(result.sigma).toBeCloseTo(5, 8)
    expect(result.LEffYears).toBeCloseTo(0.05, 8)
    expect(result.LEff).toBeCloseTo(0.05, 8)
    expect(result.d).toBeCloseTo(D, 8)
    const SS = normsInv(0.95) * 5 * Math.sqrt(0.3)
    expect(result.SS).toBeCloseTo(SS, 6)
    expect(result.RoP).toBeCloseTo(D * 0.05 + SS, 6)
    expect(result.maxOnHand).toBeCloseTo(result.eoq.Q + SS, 6)
    expect(result.minOnHand).toBeCloseTo(SS, 6)
    expect(result.extraHolding).toBeCloseTo(SS * h, 6)
    expect(result.pipeline).toBeCloseTo(0.3 / 0.25, 8)
  })

  it('keeps the same physical lead time when the clock is in days', () => {
    const result = safetyStock({
      D,
      K,
      h,
      L: 36.5,
      LUnit: 'days',
      daysPerYear: 365,
      service: 0.95,
      sigmaD: 3,
      sigmaL: 4,
    })
    // 36.5 days is 0.1 year, shorter than t* = 0.25, so L_eff = L.
    expect(result.LYears).toBeCloseTo(0.1, 8)
    expect(result.LEff).toBeCloseTo(36.5, 6)
    expect(result.d).toBeCloseTo(D / 365, 8)
    const SS = normsInv(0.95) * 5 * Math.sqrt(36.5)
    expect(result.SS).toBeCloseTo(SS, 6)
    expect(result.RoP).toBeCloseTo((D / 365) * 36.5 + SS, 6)
    expect((D / 365) * 36.5).toBeCloseTo(80, 8)
  })

  it('sets RoP = SS when L is an exact number of cycles', () => {
    const result = safetyStock({
      D,
      K,
      h,
      L: 0.5,
      LUnit: 'years',
      daysPerYear: 365,
      service: 0.9,
      sigmaD: 5,
      sigmaL: 0,
    })
    expect(result.LEff).toBe(0)
    expect(result.RoP).toBeCloseTo(result.SS, 8)
    expect(result.sigma).toBeCloseTo(5, 8)
    expect(result.SS).toBeCloseTo(normsInv(0.9) * 5 * Math.sqrt(0.5), 6)
  })

  it('does not change safety stock when the time unit is rescaled', () => {
    const days = safetyStock({
      D,
      K,
      h,
      L: 14,
      LUnit: 'days',
      daysPerYear: 365,
      service: 0.95,
      sigmaD: 4,
      sigmaL: 0,
    })
    const scale = sigmaScale('days', 'weeks', 365)
    const weeks = safetyStock({
      D,
      K,
      h,
      L: fromYears(toYears(14, 'days', 365), 'weeks', 365),
      LUnit: 'weeks',
      daysPerYear: 365,
      service: 0.95,
      sigmaD: 4 * scale,
      sigmaL: 0,
    })
    expect(weeks.LEff).toBeCloseTo(2, 6)
    expect(weeks.SS).toBeCloseTo(days.SS, 6)
    expect(weeks.RoP).toBeCloseTo(days.RoP, 6)
    expect(demandPerUnit(D, 'days', 365) * 14).toBeCloseTo(demandPerUnit(D, 'weeks', 365) * weeks.LEff, 6)
  })
})

describe('multi-item budget', () => {
  const items = [
    { name: 'Fastener', D: 1000, c: 10 },
    { name: 'Bracket', D: 400, c: 25 },
  ]

  it('binds at λ = 3.8 and orders 50 and 20 when B = 500 and K = 50', () => {
    const result = multiItemBudget(50, 0.2, 500, items)
    expect(result.ok).toBe(true)
    // Σ √(Dc) = 100 + 100 = 200
    // λ = (50 / (2 · 500²)) · 200² − 0.2 = 4 − 0.2 = 3.8
    expect(result.sumSqrt).toBeCloseTo(200, 8)
    expect(result.lambdaRaw).toBeCloseTo(3.8, 8)
    expect(result.lambda).toBeCloseTo(3.8, 8)
    expect(result.binding).toBe(true)
    expect(result.items[0].Q).toBeCloseTo(50, 6)
    expect(result.items[1].Q).toBeCloseTo(20, 6)
    expect(result.totalValue).toBeCloseTo(500, 4)
    expect(result.totalValue).toBeCloseTo(result.budget, 4)
  })

  it('drops λ to 0 when the budget is loose, and quantities no longer depend on B', () => {
    const loose = multiItemBudget(50, 0.2, 10000, items)
    expect(loose.binding).toBe(false)
    expect(loose.lambdaRaw).toBeLessThan(0)
    expect(loose.lambda).toBe(0)
    expect(loose.items[0].Q).toBeCloseTo(Math.sqrt(50000), 6)
    expect(loose.items[1].Q).toBeCloseTo(Math.sqrt(8000), 6)
    expect(loose.totalValue).toBeCloseTo(loose.unconstrainedValue, 4)
    expect(loose.totalValue).toBeLessThan(10000)
  })

  it('pins quantities to the budget, so a different K changes λ but not Q when the constraint binds', () => {
    const lowK = multiItemBudget(50, 0.2, 500, items)
    const highK = multiItemBudget(100, 0.2, 500, items)
    expect(highK.lambda).toBeCloseTo(7.8, 8)
    expect(highK.items[0].Q).toBeCloseTo(lowK.items[0].Q, 6)
    expect(highK.items[1].Q).toBeCloseTo(lowK.items[1].Q, 6)
    expect(highK.totalCost).toBeGreaterThan(lowK.totalCost)
  })

  it('rejects a bad row', () => {
    expect(multiItemBudget(50, 0.2, 500, []).ok).toBe(false)
    expect(multiItemBudget(50, 0, 500, items).ok).toBe(false)
    expect(multiItemBudget(50, 0.2, 500, [{ name: 'Bolt', D: 10, c: 0 }]).ok).toBe(false)
  })
})

describe('formatting', () => {
  it('groups thousands and trims leftover zeros', () => {
    expect(formatNum(40000, 2)).toBe('40\u202F000')
    expect(formatNum(200, 2)).toBe('200')
    expect(formatNum(0.25, 4)).toBe('0.25')
    expect(formatNum(91.25, 2)).toBe('91.25')
    expect(formatNum(-3.5, 2)).toBe('−3.5')
    expect(formatNum(Number.NaN, 2)).toBe('—')
  })
})
