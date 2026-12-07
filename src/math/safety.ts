import { cycleRemainder, eoq, type EoqResult } from './eoq'
import { normsInv } from './normal'
import { finiteNonNegative, finitePositive } from './validate'

export type TimeUnit = 'days' | 'weeks' | 'years'

export interface SafetyInput {
  D: number
  K: number
  h: number
  L: number
  LUnit: TimeUnit
  daysPerYear: number
  service: number
  sigmaD: number
  sigmaL: number
}

export interface SafetyResult {
  ok: boolean
  message?: string
  eoq: EoqResult
  z: number
  sigma: number
  d: number
  LYears: number
  LEffYears: number
  LEff: number
  SS: number
  RoP: number
  maxOnHand: number
  minOnHand: number
  averageOnHand: number
  extraHolding: number
  pipeline: number
}

const EMPTY_EOQ: EoqResult = {
  ok: false,
  Q: NaN,
  C: NaN,
  t: NaN,
  ordersPerYear: NaN,
  maxInventory: NaN,
  ordering: NaN,
  holding: NaN,
}

const EMPTY: SafetyResult = {
  ok: false,
  eoq: EMPTY_EOQ,
  z: NaN,
  sigma: NaN,
  d: NaN,
  LYears: NaN,
  LEffYears: NaN,
  LEff: NaN,
  SS: NaN,
  RoP: NaN,
  maxOnHand: NaN,
  minOnHand: NaN,
  averageOnHand: NaN,
  extraHolding: NaN,
  pipeline: NaN,
}

/** Length of one lead-time unit, measured in years. */
export function yearsPerUnit(unit: TimeUnit, daysPerYear: number): number {
  if (!finitePositive(daysPerYear)) return NaN
  if (unit === 'years') return 1
  if (unit === 'days') return 1 / daysPerYear
  return 7 / daysPerYear
}

export function toYears(value: number, unit: TimeUnit, daysPerYear: number): number {
  return value * yearsPerUnit(unit, daysPerYear)
}

export function fromYears(years: number, unit: TimeUnit, daysPerYear: number): number {
  const span = yearsPerUnit(unit, daysPerYear)
  if (!finitePositive(span)) return NaN
  return years / span
}

/** Demand rate d in the same time unit as L. */
export function demandPerUnit(D: number, unit: TimeUnit, daysPerYear: number): number {
  return D * yearsPerUnit(unit, daysPerYear)
}

/**
 * Factor that keeps SS = z σ √L unchanged when the lead-time unit changes.
 * σ is a demand standard deviation per period, so it scales with √(period length).
 */
export function sigmaScale(from: TimeUnit, to: TimeUnit, daysPerYear: number): number {
  const oldSpan = yearsPerUnit(from, daysPerYear)
  const newSpan = yearsPerUnit(to, daysPerYear)
  if (!finitePositive(oldSpan) || !finitePositive(newSpan)) return NaN
  return Math.sqrt(newSpan / oldSpan)
}

/**
 * Course sheet:
 *   σ = √(σ_D² + σ_L²)
 *   SS = z σ √L
 *   RoP = d L_eff + SS
 *   L_eff = L mod t*
 * L, d, σ_D and σ_L all use the same time unit. t* comes from the basic EOQ.
 */
export function safetyStock(input: SafetyInput): SafetyResult {
  const base = eoq(input.D, input.K, input.h)
  if (!base.ok) return { ...EMPTY, message: base.message, eoq: base }

  if (!finiteNonNegative(input.L)) return { ...EMPTY, message: 'Lead time L cannot be negative.', eoq: base }
  if (!finitePositive(input.daysPerYear)) {
    return { ...EMPTY, message: 'Days per year must be greater than zero.', eoq: base }
  }
  if (!(input.service > 0 && input.service < 1)) {
    return { ...EMPTY, message: 'Service level must be between 0 and 1 (not including the ends).', eoq: base }
  }
  if (!finiteNonNegative(input.sigmaD) || !finiteNonNegative(input.sigmaL)) {
    return { ...EMPTY, message: 'σ_D and σ_L cannot be negative.', eoq: base }
  }

  const z = normsInv(input.service)
  const sigma = Math.sqrt(input.sigmaD ** 2 + input.sigmaL ** 2)
  const SS = z * sigma * Math.sqrt(input.L)
  const LYears = toYears(input.L, input.LUnit, input.daysPerYear)
  const LEffYears = cycleRemainder(LYears, base.t)
  const LEff = fromYears(LEffYears, input.LUnit, input.daysPerYear)
  const d = demandPerUnit(input.D, input.LUnit, input.daysPerYear)
  const RoP = d * LEff + SS

  return {
    ok: true,
    eoq: base,
    z,
    sigma,
    d,
    LYears,
    LEffYears,
    LEff,
    SS,
    RoP,
    maxOnHand: base.Q + SS,
    minOnHand: SS,
    averageOnHand: base.Q / 2 + SS,
    extraHolding: SS * input.h,
    pipeline: LYears / base.t,
  }
}
