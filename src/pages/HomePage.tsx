import { Link } from 'react-router'
import { games as registry, type GameEntry } from '../games/registry'

export function GameTiles({ games }: { games: readonly GameEntry[] }) {
  return (
    <ul>
      {games.map((game) => (
        <li key={game.slug}>
          {game.status === 'ready' ? (
            <Link to={`/games/${game.slug}`}>
              <GameTileContent game={game} />
            </Link>
          ) : (
            <div>
              <GameTileContent game={game} />
              <p>Coming soon</p>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

function GameTileContent({ game }: { game: GameEntry }) {
  return (
    <>
      <span aria-hidden="true">{game.icon}</span>
      <h2>{game.title}</h2>
      <p>{game.tagline}</p>
    </>
  )
}

export function Component() {
  return (
    <main>
      <h1>Boardwalk Arcade</h1>
      <GameTiles games={registry} />
    </main>
  )
}
