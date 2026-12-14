import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { GameShell } from './GameShell'

function renderShell(overrides: Partial<Parameters<typeof GameShell>[0]> = {}) {
  const props = {
    title: 'Tic-Tac-Toe',
    howToPlay: <p>Get three in a row.</p>,
    status: 'Your turn!',
    onNewGame: vi.fn(),
    children: <p>Board goes here</p>,
    ...overrides,
  }
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>Arcade home</p> },
      { path: '/play', element: <GameShell {...props} /> },
    ],
    { initialEntries: ['/play'] },
  )
  const view = render(<RouterProvider router={router} />)
  const rerenderShell = (next: Partial<typeof props>) => {
    // Rebuild the router so the same shell receives new props.
    const nextRouter = createMemoryRouter(
      [{ path: '/play', element: <GameShell {...props} {...next} /> }],
      { initialEntries: ['/play'] },
    )
    view.rerender(<RouterProvider router={nextRouter} />)
  }
  return { props, router, rerenderShell }
}

describe('GameShell', () => {
  it('renders exactly one main landmark and one level-1 heading', () => {
    renderShell()

    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('shows the game title as the main heading', () => {
    renderShell()
    expect(screen.getByRole('heading', { level: 1, name: 'Tic-Tac-Toe' })).toBeInTheDocument()
  })

  it('shows the board slot content', () => {
    renderShell()
    const board = screen.getByRole('region', { name: 'Game board' })
    expect(board).toHaveTextContent('Board goes here')
  })

  it('opens and closes the how-to-play panel', async () => {
    const user = userEvent.setup()
    renderShell()
    const summary = screen.getByText('How to play')
    const details = summary.closest('details')
    expect(details).not.toHaveAttribute('open')

    await user.click(summary)
    expect(details).toHaveAttribute('open')
    expect(screen.getByText('Get three in a row.')).toBeVisible()

    await user.click(summary)
    expect(details).not.toHaveAttribute('open')
  })

  it('calls onNewGame once when New game is pressed', async () => {
    const user = userEvent.setup()
    const { props } = renderShell()
    const button = screen.getByRole('button', { name: 'New game' })
    expect(button).toHaveAttribute('type', 'button')

    await user.click(button)
    expect(props.onNewGame).toHaveBeenCalledTimes(1)
  })

  it('links Back to arcade to the home page and goes there', async () => {
    const user = userEvent.setup()
    const { router } = renderShell()
    const link = screen.getByRole('link', { name: 'Back to arcade' })
    expect(link).toHaveAttribute('href', '/')

    await user.click(link)
    expect(router.state.location.pathname).toBe('/')
    expect(await screen.findByText('Arcade home')).toBeInTheDocument()
  })

  it('announces status messages politely', () => {
    renderShell()
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveTextContent('Your turn!')
  })

  it('updates the same status region when the message changes', () => {
    const { rerenderShell } = renderShell()
    const before = screen.getByRole('status')

    rerenderShell({ status: 'You win!' })

    const after = screen.getByRole('status')
    expect(after).toBe(before)
    expect(after).toHaveTextContent('You win!')
  })

  it('keeps the status region on the page when there is no message', () => {
    renderShell({ status: '' })
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toBeEmptyDOMElement()
  })
})
