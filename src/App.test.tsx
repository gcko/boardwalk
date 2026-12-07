import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import App from './App'

// App has nothing interactive yet, so this small component exists only to
// show the user-event pattern that later component tests should follow.
function Counter() {
  const [count, setCount] = useState(0)
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  )
}

describe('App', () => {
  it('renders the arcade heading', async () => {
    render(<App />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Boardwalk Arcade' }),
    ).toBeInTheDocument()
  })
})

describe('user-event example', () => {
  it('updates the UI when the user clicks', async () => {
    const user = userEvent.setup()
    render(<Counter />)

    await user.click(screen.getByRole('button', { name: 'Clicked 0 times' }))

    expect(screen.getByRole('button', { name: 'Clicked 1 times' })).toBeInTheDocument()
  })
})
