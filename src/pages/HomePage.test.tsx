import { lazy } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { games, type GameEntry } from '../games/registry'
import { Component as HomePage, GameTiles } from './HomePage'

function renderAt(home: React.ReactNode) {
  const router = createMemoryRouter(
    [
      { path: '/', element: home },
      { path: '/games/:slug', element: <p>A game page</p> },
    ],
    { initialEntries: ['/'] },
  )
  render(<RouterProvider router={router} />)
  return router
}

const renderTiles = (list: readonly GameEntry[]) => renderAt(<GameTiles games={list} />)

const testGames: readonly GameEntry[] = [
  {
    slug: 'sample-ready',
    title: 'Sample Ready',
    tagline: 'A game you can play.',
    icon: '🎲',
    status: 'ready',
    component: lazy(() => Promise.resolve({ default: () => null })),
  },
  {
    slug: 'sample-later',
    title: 'Sample Later',
    tagline: 'A game on the way.',
    icon: '🐚',
    status: 'coming-soon',
  },
]

describe('home page', () => {
  it('shows one tile per registry game, with title and tagline', () => {
    renderAt(<HomePage />)

    const tiles = screen.getAllByRole('listitem')
    expect(tiles).toHaveLength(games.length)
    games.forEach((game, index) => {
      const tile = within(tiles[index] as HTMLElement)
      expect(tile.getByRole('heading', { level: 2, name: game.title })).toBeInTheDocument()
      expect(tile.getByText(game.tagline)).toBeInTheDocument()
    })
  })

  it('marks every coming-soon game and gives it no link', () => {
    renderAt(<HomePage />)

    expect(screen.getAllByText('Coming soon')).toHaveLength(games.length)
    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })

  it('links a ready game to its page and leaves a coming-soon game unlinked', () => {
    renderTiles(testGames)

    expect(screen.getByRole('link', { name: /Sample Ready/ })).toHaveAttribute(
      'href',
      '/games/sample-ready',
    )
    const later = screen.getByText('Sample Later').closest('li')
    expect(later).not.toBeNull()
    expect(within(later as HTMLElement).queryByRole('link')).not.toBeInTheDocument()
    expect(within(later as HTMLElement).getByText('Coming soon')).toBeInTheDocument()
  })

  it('shows only the games it is given', () => {
    renderTiles(testGames.filter((game) => game.status === 'coming-soon'))

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.queryByText('Sample Ready')).not.toBeInTheDocument()
  })

  it('stays put when a coming-soon tile is clicked', async () => {
    const user = userEvent.setup()
    const router = renderTiles(testGames)

    await user.click(screen.getByText('Sample Later'))
    await user.click(screen.getByText('A game on the way.'))

    expect(router.state.location.pathname).toBe('/')
  })

  it('keeps the arcade heading', () => {
    renderAt(<HomePage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Boardwalk Arcade' })).toBeInTheDocument()
  })
})
