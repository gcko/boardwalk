
import { lazy } from 'react'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { GameEntry } from '../games/registry'
import { createGamePage } from './GamePage'

const testRegistry: readonly GameEntry[] = [
  {
    slug: 'ready-game',
    title: 'Ready Game',
    tagline: 'A playable test game.',
    icon: '🎮',
    status: 'ready',
    component: lazy(() =>
      Promise.resolve({
        default: () => <p>Ready game component rendered</p>,
      }),
    ),
  },
  {
    slug: 'coming-soon-game',
    title: 'Coming Soon Game',
    tagline: 'A game coming soon.',
    icon: '🎲',
    status: 'coming-soon',
  },
]

function renderGamePage(path: string) {
  const GamePage = createGamePage(testRegistry)
  const router = createMemoryRouter(
    [{ path: '/games/:slug', Component: GamePage }],
    { initialEntries: [path] },
  )

  render(<RouterProvider router={router} />)
}

describe('GamePage', () => {
  it('renders the component for a ready game', async () => {
    renderGamePage('/games/ready-game')

    expect(
      await screen.findByText('Ready game component rendered'),
    ).toBeInTheDocument()
  })

  it('shows the friendly 404 page for a coming-soon game', async () => {
    renderGamePage('/games/coming-soon-game')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'This part of the boardwalk is closed!',
      }),
    ).toBeInTheDocument()
  })

  it('shows the friendly 404 page for an unknown game', async () => {
    renderGamePage('/games/unknown-game')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'This part of the boardwalk is closed!',
      }),
    ).toBeInTheDocument()
  })
})
