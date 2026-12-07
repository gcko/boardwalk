import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from './routes'

const closedHeading = 'This part of the boardwalk is closed!'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('routes', () => {
  it('shows the arcade home at /', async () => {
    renderAt('/')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Boardwalk Arcade' }),
    ).toBeInTheDocument()
  })

  it('shows the friendly 404 page at /games/unknown', async () => {
    renderAt('/games/unknown')

    expect(
      await screen.findByRole('heading', { level: 1, name: closedHeading }),
    ).toBeInTheDocument()
  })

  it('shows the friendly 404 page for a path that matches nothing', async () => {
    renderAt('/nope/at/all')

    expect(
      await screen.findByRole('heading', { level: 1, name: closedHeading }),
    ).toBeInTheDocument()
  })

  it('goes back and forward through history', async () => {
    const router = renderAt('/')
    await screen.findByRole('heading', { name: 'Boardwalk Arcade' })

    await act(() => router.navigate('/games/unknown'))
    expect(await screen.findByRole('heading', { name: closedHeading })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/games/unknown')

    await act(() => router.navigate(-1))
    expect(await screen.findByRole('heading', { name: 'Boardwalk Arcade' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')

    await act(() => router.navigate(1))
    expect(await screen.findByRole('heading', { name: closedHeading })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/games/unknown')
  })

  it('takes the player home from the 404 page', async () => {
    const user = userEvent.setup()
    const router = renderAt('/games/unknown')

    await user.click(await screen.findByRole('link', { name: 'Back to the arcade' }))

    expect(await screen.findByRole('heading', { name: 'Boardwalk Arcade' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('loads every route component lazily', () => {
    expect(routes.length).toBeGreaterThan(0)
    for (const route of routes) {
      expect(route.lazy).toBeTypeOf('function')
      expect(route.Component).toBeUndefined()
      expect(route.element).toBeUndefined()
    }
  })
})
