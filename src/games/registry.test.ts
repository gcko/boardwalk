import { lazy } from 'react'
import { describe, expect, it } from 'vitest'
import { games, type GameEntry } from './registry'

const lazyGame = lazy(() => Promise.resolve({ default: () => null }))

describe('game registry', () => {
  it('lists the four planned games in order, all coming soon', () => {
    expect(games.map((game) => [game.slug, game.title, game.status])).toEqual([
      ['tic-tac-toe', 'Tic-Tac-Toe', 'coming-soon'],
      ['crab-dig', 'Crab Dig', 'coming-soon'],
      ['four-in-a-row', 'Four in a Row', 'coming-soon'],
      ['sandcastle-words', 'Sandcastle Words', 'coming-soon'],
    ])
  })

  it('gives every game a tagline and an icon', () => {
    for (const game of games) {
      expect(game.tagline.trim()).not.toBe('')
      expect(game.icon.trim()).not.toBe('')
    }
  })

  it('uses a unique slug for every game', () => {
    const slugs = games.map((game) => game.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('needs a lazy component for a ready game, and none for a coming-soon game', () => {
    // Checked by `npm run typecheck`: each @ts-expect-error fails the build if
    // the entry below it ever starts to compile.
    const details = { slug: 'sample', title: 'Sample', tagline: 'A sample.', icon: '🐚' }
    // @ts-expect-error a ready game must have a component
    const readyWithoutComponent: GameEntry = { ...details, status: 'ready' }
    const comingSoon: GameEntry = { ...details, status: 'coming-soon' }
    // @ts-expect-error a coming-soon game has no component yet
    const comingSoonWithComponent: GameEntry = { ...comingSoon, component: lazyGame }

    expect([readyWithoutComponent, comingSoonWithComponent]).toHaveLength(2)
  })
})
