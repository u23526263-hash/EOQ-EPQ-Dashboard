export function finitePositive(value: number): boolean {
  return Number.isFinite(value) && value > 0
}

export function finiteNonNegative(value: number): boolean {
  return Number.isFinite(value) && value >= 0
}
