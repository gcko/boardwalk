import { Link } from 'react-router'

export function Component() {
  return (
    <main>
      <h1>This part of the boardwalk is closed!</h1>
      <p>We could not find that page. Let's head back to the games.</p>
      <Link to="/">Back to the arcade</Link>
    </main>
  )
}
