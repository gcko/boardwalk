import { useState } from 'react'
import { GameShell } from '../components/GameShell'

const firstStatus = 'Your turn!'

// Development-only page for looking at GameShell on its own.
export function Component() {
  const [status, setStatus] = useState(firstStatus)

  return (
    <GameShell
      title="GameShell demo"
      howToPlay={<p>This is a practice page. Press the buttons to see what they do.</p>}
      status={status}
      onNewGame={() => setStatus(firstStatus)}
    >
      <p>Your game board goes here.</p>
      <button type="button" onClick={() => setStatus('Nice move!')}>
        Pretend to play
      </button>
    </GameShell>
  )
}
