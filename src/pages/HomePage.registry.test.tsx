import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { Component as HomePage } from './HomePage'

// Swap the real registry for one made-up game, so this test fails if the home
// page ever lists games from anywhere other than the registry.
vi.mock('../games/registry', () => ({
  games: [
    {
      slug: 'only-from-registry',
      title: 'Only From The Registry',
      tagline: 'This game exists only in the mocked registry.',
      icon: '🐚',
      status: 'coming-soon',
    },
  ],
}))

describe('home page and the registry', () => {
  it('shows exactly the games in the registry, and no others', () => {
    const router = createMemoryRouter([{ path: '/', element: <HomePage /> }])
    render(<RouterProvider router={router} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Only From The Registry' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Tic-Tac-Toe' })).not.toBeInTheDocument()
  })
})
