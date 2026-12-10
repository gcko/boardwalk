import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { appRoutes, routes } from './routes'

const closedHeading = 'This part of the boardwalk is closed!'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('routes', () => {
  it('shows a loading message until the first page is ready', async () => {
    render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/'] })} />)

    expect(screen.getByRole('status')).toHaveTextContent('Getting the arcade ready...')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Boardwalk Arcade' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('keeps the settings menu in a header on every page, including the 404 page', async () => {
    for (const path of ['/', '/nowhere']) {
      const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
      const { unmount } = render(<RouterProvider router={router} />)

      expect(await screen.findByRole('main')).toBeInTheDocument()
      expect(screen.getByRole('banner')).toHaveTextContent('Settings')
      unmount()
    }
  })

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
    expect(
      screen.getByText("We can't find that page. Let's head back to the games."),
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

  // Separate chunks per page are confirmed by `npm run build`; this guards the
  // route shape and that each lazy module really provides a page component.
  it('loads every route component lazily', async () => {
    expect(routes.length).toBeGreaterThan(0)
    for (const route of routes) {
      expect(route.Component).toBeUndefined()
      expect(route.element).toBeUndefined()
      expect(route.lazy).toBeTypeOf('function')
      if (typeof route.lazy !== 'function') continue
      const loaded = await route.lazy()
      expect(loaded.Component).toBeTypeOf('function')
    }
  })

  it('shows the GameShell demo page at /dev/game-shell during development', async () => {
    renderAt('/dev/game-shell')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'GameShell demo' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Your game board goes here.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Your turn!')
  })

  it('resets the demo status when New game is pressed', async () => {
    const user = userEvent.setup()
    renderAt('/dev/game-shell')

    await user.click(await screen.findByRole('button', { name: 'Pretend to play' }))
    expect(screen.getByRole('status')).toHaveTextContent('Nice move!')

    await user.click(screen.getByRole('button', { name: 'New game' }))
    expect(screen.getByRole('status')).toHaveTextContent('Your turn!')
  })
})

describe('routes outside development', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('leaves the demo route out and shows the friendly 404 page', async () => {
    vi.stubEnv('DEV', false)
    vi.resetModules()
    const { routes: prodRoutes } = await import('./routes')

    expect(prodRoutes.some((route) => route.path === '/dev/game-shell')).toBe(false)

    const router = createMemoryRouter(prodRoutes, { initialEntries: ['/dev/game-shell'] })
    render(<RouterProvider router={router} />)
    expect(
      await screen.findByRole('heading', { level: 1, name: closedHeading }),
    ).toBeInTheDocument()
  })
})
