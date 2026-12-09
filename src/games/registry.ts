import type { ComponentType, LazyExoticComponent } from 'react'

export type GameStatus = 'ready' | 'coming-soon'

type GameDetails = {
  slug: string
  title: string
  tagline: string
  /** A decorative emoji shown on the game's tile. */
  icon: string
}

/**
 * A game that can be played has a lazy component, built with
 * `lazy(() => import('./some-game/SomeGame'))`. A coming-soon game has none yet.
 */
export type GameEntry =
  | (GameDetails & { status: 'ready'; component: LazyExoticComponent<ComponentType> })
  | (GameDetails & { status: 'coming-soon'; component?: undefined })

export const games: readonly GameEntry[] = [
  {
    slug: 'tic-tac-toe',
    title: 'Tic-Tac-Toe',
    tagline: 'Get three in a row on a 3x3 grid, against a friend or the computer.',
    icon: '❌',
    status: 'coming-soon',
  },
  {
    slug: 'crab-dig',
    title: 'Crab Dig',
    tagline: 'Dig up the beach using number clues, without waking the sleepy crabs.',
    icon: '🦀',
    status: 'coming-soon',
  },
  {
    slug: 'four-in-a-row',
    title: 'Four in a Row',
    tagline: 'Drop discs into the grid and line up four before your opponent does.',
    icon: '🔴',
    status: 'coming-soon',
  },
  {
    slug: 'sandcastle-words',
    title: 'Sandcastle Words',
    tagline: 'Guess the hidden word before the waves wash your sandcastle away.',
    icon: '🏰',
    status: 'coming-soon',
  },
]
