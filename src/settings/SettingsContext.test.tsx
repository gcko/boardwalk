import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SettingsProvider, useSettings } from './SettingsContext'

// jsdom has no matchMedia, so tests that care about the device setting add one.
function stubMatchMedia(prefersReducedMotion: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: prefersReducedMotion && query === '(prefers-reduced-motion: reduce)',
      media: query,
    })),
  )
}

function wrapper({ children }: { children: ReactNode }) {
  return <SettingsProvider>{children}</SettingsProvider>
}

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('SettingsProvider', () => {
  it('starts with sound on and less motion off', () => {
    stubMatchMedia(false)

    const { result } = renderHook(() => useSettings(), { wrapper })

    expect(result.current.sound).toBe(true)
    expect(result.current.reduceMotion).toBe(false)
  })

  it('turns less motion on when the device asks for it and nothing is chosen', () => {
    stubMatchMedia(true)

    const { result } = renderHook(() => useSettings(), { wrapper })

    expect(result.current.reduceMotion).toBe(true)
  })

  it('prefers the saved choice over the device setting', () => {
    stubMatchMedia(true)
    window.localStorage.setItem('boardwalk.reduceMotion', 'false')

    const { result } = renderHook(() => useSettings(), { wrapper })

    expect(result.current.reduceMotion).toBe(false)
  })

  it('ignores a saved sound value that is not on or off', () => {
    window.localStorage.setItem('boardwalk.sound', '"banana"')

    const { result } = renderHook(() => useSettings(), { wrapper })

    expect(result.current.sound).toBe(true)
  })

  it('copes with a browser that has no matchMedia', () => {
    const { result } = renderHook(() => useSettings(), { wrapper })

    expect(result.current.reduceMotion).toBe(false)
  })

  it('complains when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useSettings())).toThrow(
      'useSettings must be used inside <SettingsProvider>',
    )
  })
})
