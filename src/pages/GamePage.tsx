
import { Suspense } from 'react'
import { useParams } from 'react-router'
import { games, type GameEntry } from '../games/registry'
import { Component as NotFound } from './NotFoundPage'

export function createGamePage(registry: readonly GameEntry[]) {
  return function GamePage() {
    const { slug } = useParams()

    const game = registry.find((entry) => entry.slug === slug)

    if (!game || game.status !== 'ready') {
      return <NotFound />
    }

    const GameComponent = game.component

    return (
      <Suspense fallback={<p role="status">Loading game...</p>}>
        <GameComponent />
      </Suspense>
    )
  }
}

export const Component = createGamePage(games)
