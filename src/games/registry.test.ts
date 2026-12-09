import { describe, expect, it } from 'vitest'
import { games } from './registry'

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

  it('gives every ready game a lazy component', () => {
    for (const game of games) {
      if (game.status === 'ready') expect(game.component).toBeDefined()
    }
  })
})
