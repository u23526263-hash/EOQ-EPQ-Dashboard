import { describe, expect, it } from 'vitest'
import { cloneState, DEFAULT_STATE } from './defaults'
import { parseState, serializeState } from './url'

describe('shareable URL', () => {
  it('round-trips the default scenario', () => {
    const state = cloneState()
    const again = parseState(serializeState(state))
    expect(again).toEqual(state)
  })

  it('round-trips an edited scenario, including item names', () => {
    const state = cloneState({
      ...DEFAULT_STATE,
      tab: 'safety',
      D: 24000,
      L: 10,
      LUnit: 'weeks',
      service: 0.99,
      sigmaL: 6,
      currency: '$',
      useOptimalB: false,
      b: 12.5,
      items: [
        { name: 'Gear 2', D: 50, c: 3.5 },
        { name: 'Plate', D: 80, c: 1 },
      ],
    })
    expect(parseState(`?${serializeState(state)}`)).toEqual(state)
  })

  it('falls back when a value is missing or nonsense', () => {
    const parsed = parseState('?tab=nope&D=abc&LUnit=fortnight&items=onlyname')
    expect(parsed.tab).toBe('eoq')
    expect(parsed.D).toBe(DEFAULT_STATE.D)
    expect(parsed.LUnit).toBe('days')
    expect(parsed.items).toEqual(DEFAULT_STATE.items)
  })

  it('starts from the defaults when the query is empty', () => {
    expect(parseState('')).toEqual(cloneState())
  })
})
