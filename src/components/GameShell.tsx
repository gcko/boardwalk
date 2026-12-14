import type { ReactNode } from 'react'
import { Link } from 'react-router'

export type GameShellProps = {
  title: string
  howToPlay: ReactNode
  status: ReactNode
  onNewGame: () => void
  children: ReactNode
}
/**
 * The root of every game page.
 * Provides the page's only <main> landmark and <h1> heading.
 * Game components must not add another <main> or page heading.
 */
export function GameShell({ title, howToPlay, status, onNewGame, children }: GameShellProps) {
  return (
    <main>
      <h1>{title}</h1>
      <details>
        <summary>How to play</summary>
        <div>{howToPlay}</div>
      </details>
      {/* Always mounted so screen readers notice when its text changes. */}
      <div role="status" aria-live="polite" aria-atomic="true">
        {status}
      </div>
      <section aria-label="Game board">{children}</section>
      <button type="button" onClick={onNewGame}>
        New game
      </button>
      <Link to="/">Back to arcade</Link>
    </main>
  )
}
