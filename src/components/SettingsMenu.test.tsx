import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SettingsProvider } from '../settings/SettingsContext'
import { SettingsMenu } from './SettingsMenu'

function renderMenu() {
  return render(
    <SettingsProvider>
      <SettingsMenu />
    </SettingsProvider>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  window.localStorage.clear()
})

describe('SettingsMenu', () => {
  it('offers Sound (on) and Less motion (off) checkboxes under Settings', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(screen.getByText('Settings'))

    expect(screen.getByRole('checkbox', { name: 'Sound' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Less motion' })).not.toBeChecked()
  })

  it('turns sound off and remembers it', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(screen.getByRole('checkbox', { name: 'Sound' }))

    expect(screen.getByRole('checkbox', { name: 'Sound' })).not.toBeChecked()
    expect(window.localStorage.getItem('boardwalk.sound')).toBe('false')
  })

  it('shows Less motion as on when the device asks for it', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' })),
    )
    renderMenu()

    expect(screen.getByRole('checkbox', { name: 'Less motion' })).toBeChecked()
  })

  it('remembers a motion choice after a reload', async () => {
    const user = userEvent.setup()
    const first = renderMenu()
    await user.click(screen.getByRole('checkbox', { name: 'Less motion' }))
    await user.click(screen.getByRole('checkbox', { name: 'Sound' }))
    first.unmount()

    renderMenu()

    expect(screen.getByRole('checkbox', { name: 'Less motion' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Sound' })).not.toBeChecked()
  })

  it('still works when the browser will not let it save', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    renderMenu()

    await user.click(screen.getByRole('checkbox', { name: 'Sound' }))

    expect(screen.getByRole('checkbox', { name: 'Sound' })).not.toBeChecked()
  })
})
