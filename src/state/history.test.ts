import { afterEach, describe, expect, it, vi } from 'vitest'
import { createUrlWriter } from './history'

afterEach(() => {
  vi.useRealTimers()
})

describe('URL replace coalescing', () => {
  it('writes the latest address once after a burst of edits', () => {
    vi.useFakeTimers()
    const replace = vi.fn()
    const writer = createUrlWriter(replace, 250)
    let url = '/?D=1'
    writer.schedule(() => url)
    url = '/?D=2'
    writer.schedule(() => url)
    url = '/?D=3'
    writer.schedule(() => url)
    vi.advanceTimersByTime(249)
    expect(replace).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(replace).toHaveBeenCalledTimes(1)
    expect(replace).toHaveBeenCalledWith('/?D=3')
  })

  it('reads the address at flush time, so a hash change in between is kept', () => {
    vi.useFakeTimers()
    const replace = vi.fn()
    const writer = createUrlWriter(replace, 250)
    let url = '/?D=1'
    writer.schedule(() => url)
    url = '/?D=1#how-to'
    vi.advanceTimersByTime(250)
    expect(replace).toHaveBeenCalledWith('/?D=1#how-to')
  })

  it('flush writes immediately and a later timer does not write again', () => {
    vi.useFakeTimers()
    const replace = vi.fn()
    const writer = createUrlWriter(replace, 250)
    writer.schedule(() => '/?D=9')
    writer.flush()
    expect(replace).toHaveBeenCalledTimes(1)
    expect(replace).toHaveBeenCalledWith('/?D=9')
    vi.advanceTimersByTime(1000)
    expect(replace).toHaveBeenCalledTimes(1)
  })

  it('survives a replaceState SecurityError and still writes the next edit', () => {
    vi.useFakeTimers()
    const replace = vi.fn()
    replace.mockImplementationOnce(() => {
      throw new DOMException('Attempt to use history.replaceState() more than 100 times per 10 seconds', 'SecurityError')
    })
    const writer = createUrlWriter(replace, 250)
    writer.schedule(() => '/?D=1')
    expect(() => writer.flush()).not.toThrow()
    writer.schedule(() => '/?D=2')
    writer.flush()
    expect(replace).toHaveBeenNthCalledWith(2, '/?D=2')
  })

  it('collapses a slider-length burst to a single write', () => {
    vi.useFakeTimers()
    const replace = vi.fn()
    const writer = createUrlWriter(replace, 250)
    for (let i = 0; i < 160; i += 1) {
      const value = i
      writer.schedule(() => `/?D=${value}`)
      vi.advanceTimersByTime(16)
    }
    vi.advanceTimersByTime(250)
    expect(replace).toHaveBeenCalledTimes(1)
    expect(replace).toHaveBeenCalledWith('/?D=159')
  })
})
