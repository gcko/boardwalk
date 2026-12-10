import { act, renderHook } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePersistentState } from './usePersistentState'

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'

afterEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
})

describe('usePersistentState', () => {
  it('starts with the initial value when nothing is stored', () => {
    const { result } = renderHook(() => usePersistentState('test.key', 'hello'))

    expect(result.current[0]).toBe('hello')
  })

  it('does not write anything until a value is chosen', () => {
    renderHook(() => usePersistentState('test.key', 'hello'))

    expect(window.localStorage.getItem('test.key')).toBeNull()
  })

  it('saves a chosen value as JSON', () => {
    const { result } = renderHook(() => usePersistentState('test.key', 1))

    act(() => result.current[1](5))

    expect(result.current[0]).toBe(5)
    expect(window.localStorage.getItem('test.key')).toBe('5')
  })

  it('supports updating from the previous value', () => {
    const { result } = renderHook(() => usePersistentState('test.key', 1))

    act(() => result.current[1]((previous) => previous + 1))
    act(() => result.current[1]((previous) => previous + 1))

    expect(result.current[0]).toBe(3)
    expect(window.localStorage.getItem('test.key')).toBe('3')
  })

  it('saves once per change, even in StrictMode', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const { result } = renderHook(() => usePersistentState('test.key', 1), {
      wrapper: StrictMode,
    })

    act(() => result.current[1]((previous) => previous + 1))

    expect(result.current[0]).toBe(2)
    expect(setItem).toHaveBeenCalledTimes(1)
    expect(setItem).toHaveBeenCalledWith('test.key', '2')
  })

  it('remembers the value after a reload', () => {
    const first = renderHook(() => usePersistentState('test.key', false))
    act(() => first.result.current[1](true))
    first.unmount()

    const second = renderHook(() => usePersistentState('test.key', false))

    expect(second.result.current[0]).toBe(true)
  })

  it('falls back to the initial value when the stored text is not valid JSON', () => {
    window.localStorage.setItem('test.key', '{oops')

    const { result } = renderHook(() => usePersistentState('test.key', 'safe'))

    expect(result.current[0]).toBe('safe')
  })

  it('falls back to the initial value when the stored value fails the check', () => {
    window.localStorage.setItem('test.key', JSON.stringify('banana'))

    const { result } = renderHook(() => usePersistentState('test.key', true, isBoolean))

    expect(result.current[0]).toBe(true)
  })

  it('falls back to the initial value when reading storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })

    const { result } = renderHook(() => usePersistentState('test.key', 'safe'))

    expect(result.current[0]).toBe('safe')
  })

  it('keeps the value in memory when writing storage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    const { result } = renderHook(() => usePersistentState('test.key', 'a'))

    act(() => result.current[1]('b'))

    expect(result.current[0]).toBe('b')
  })

  it('works in memory when localStorage itself is unavailable', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    const { result } = renderHook(() => usePersistentState('test.key', 'a'))

    act(() => result.current[1]('b'))

    expect(result.current[0]).toBe('b')
  })
})
