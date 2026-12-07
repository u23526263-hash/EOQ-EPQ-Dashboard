import { describe, expect, it } from 'vitest'
import { cloneState, createItem, DEFAULT_STATE, type ModelState } from './defaults'
import { parseState, serializeState } from './url'

/** Ids are session-only and are not part of the shareable URL. */
function publicState(state: ModelState) {
  return {
    ...state,
    items: state.items.map(({ id: _id, ...item }) => item),
  }
}

describe('shareable URL', () => {
  it('round-trips the default scenario', () => {
    const state = cloneState()
    const again = parseState(serializeState(state))
    expect(publicState(again)).toEqual(publicState(state))
    expect(again.items.every((item) => item.id)).toBe(true)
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
      items: [createItem({ name: 'Gear 2', D: 50, c: 3.5 }), createItem({ name: 'Plate', D: 80, c: 1 })],
    })
    expect(publicState(parseState(`?${serializeState(state)}`))).toEqual(publicState(state))
  })

  it('falls back when a value is missing or nonsense', () => {
    const parsed = parseState('?tab=nope&D=abc&LUnit=fortnight&items=onlyname')
    expect(parsed.tab).toBe('eoq')
    expect(parsed.D).toBe(DEFAULT_STATE.D)
    expect(parsed.LUnit).toBe('days')
    expect(publicState(parsed).items).toEqual(publicState(DEFAULT_STATE).items)
  })

  it('starts from the defaults when the query is empty', () => {
    expect(parseState('')).toEqual(cloneState())
  })

  it('reads older links that have no item ids, including a blank name', () => {
    const parsed = parseState('?items=~50~3.5;Plate~80~1')
    expect(parsed.items).toHaveLength(2)
    expect(parsed.items[0].name).toBe('')
    expect(parsed.items[0].D).toBe(50)
    expect(parsed.items[0].c).toBe(3.5)
    expect(parsed.items[1].name).toBe('Plate')
    expect(parsed.items[0].id).toBeTruthy()
    expect(parsed.items[1].id).toBeTruthy()
    expect(parsed.items[0].id).not.toBe(parsed.items[1].id)
  })
})
