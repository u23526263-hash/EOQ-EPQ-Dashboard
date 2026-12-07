/** @vitest-environment jsdom */
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cloneState, createItem, DEFAULT_STATE, type ModelState } from '../state/defaults'
import { BudgetView } from './BudgetView'

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(globalThis, 'ResizeObserver', { writable: true, value: ResizeObserverStub })

afterEach(() => cleanup())

function Harness({ initial }: { initial?: ModelState }) {
  const [state, setState] = useState(() => initial ?? cloneState({ ...DEFAULT_STATE, tab: 'budget' }))
  return <BudgetView state={state} patch={(partial) => setState((current) => ({ ...current, ...partial }))} />
}

describe('budget item name fields', () => {
  it('lets you type several characters into a name without losing the value or focus', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const input = screen.getByLabelText('Name of item 1')
    await user.clear(input)
    await user.type(input, 'Chlorine')
    expect((input as HTMLInputElement).value).toBe('Chlorine')
    expect(input).toBe(document.activeElement)
  })

  it('keeps typing working when two items share a name, or a name is cleared', async () => {
    const user = userEvent.setup()
    render(
      <Harness
        initial={cloneState({
          ...DEFAULT_STATE,
          tab: 'budget',
          items: [createItem({ name: 'Bolt', D: 1000, c: 10 }), createItem({ name: 'Nut', D: 400, c: 25 })],
        })}
      />,
    )
    const first = screen.getByLabelText('Name of item 1')
    const second = screen.getByLabelText('Name of item 2')
    await user.clear(second)
    await user.type(second, 'Bolt')
    expect((first as HTMLInputElement).value).toBe('Bolt')
    expect((second as HTMLInputElement).value).toBe('Bolt')
    expect(second).toBe(document.activeElement)

    await user.clear(first)
    expect((first as HTMLInputElement).value).toBe('')
    expect(first).toBe(document.activeElement)

    const table = screen.getByRole('table', { name: 'Budget-aware order quantities' })
    const rows = within(table).getAllByRole('row')
    // header + two data rows, even with a blank and a duplicate name
    expect(rows).toHaveLength(3)
  })
})
