import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useSettings } from '../settings/SettingsContext'
import { AppLayout } from './AppLayout'

function Page() {
  const { sound } = useSettings()
  return <main>Sound is {sound ? 'on' : 'off'}</main>
}

describe('AppLayout', () => {
  it('puts the settings menu in a header above the page and shares settings with it', () => {
    const router = createMemoryRouter(
      [{ Component: AppLayout, children: [{ path: '/', Component: Page }] }],
      { initialEntries: ['/'] },
    )
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('banner')).toHaveTextContent('Settings')
    expect(screen.getByRole('main')).toHaveTextContent('Sound is on')
  })
})
