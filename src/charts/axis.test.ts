import { describe, expect, it } from 'vitest'
import { inventoryAxis } from './axis'

describe('inventory axis', () => {
  it('stays non-negative for a basic sawtooth', () => {
    const axis = inventoryAxis(0, 200)
    expect(axis.ticks[0]).toBeGreaterThanOrEqual(0)
    expect(axis.ticks).toEqual([...axis.ticks].sort((a, b) => a - b))
    expect(axis.domain[0]).toBe(axis.ticks[0])
    expect(axis.domain[1]).toBe(axis.ticks[axis.ticks.length - 1])
    expect(axis.domain[1]).toBeGreaterThan(200)
  })

  it('includes zero and stays monotonic when stock goes negative', () => {
    const axis = inventoryAxis(-44.72, 178.89)
    expect(axis.ticks).toContain(0)
    expect(axis.ticks[0]).toBeLessThan(0)
    expect(axis.domain[1]).toBeGreaterThan(178.89)
    for (let i = 1; i < axis.ticks.length; i += 1) {
      expect(axis.ticks[i]).toBeGreaterThan(axis.ticks[i - 1])
    }
  })
})
