import { fromYears, sigmaScale, toYears, type TimeUnit } from '../math/safety'
import type { ModelState } from './defaults'

/** Keep the physical lead time, and rescale σ with √(period) so SS is unchanged. */
export function leadUnitPatch(state: ModelState, unit: TimeUnit): Partial<ModelState> {
  if (unit === state.LUnit) return {}
  const scale = sigmaScale(state.LUnit, unit, state.daysPerYear)
  if (!Number.isFinite(scale)) return { LUnit: unit }
  return {
    LUnit: unit,
    L: fromYears(toYears(state.L, state.LUnit, state.daysPerYear), unit, state.daysPerYear),
    sigmaD: state.sigmaD * scale,
    sigmaL: state.sigmaL * scale,
  }
}
