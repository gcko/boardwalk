import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

// Vitest runs without globals, so the setup file must unmount renders itself.
// These tests run in order: the second fails if the first one's render is left behind.
describe('test setup', () => {
  it('renders into the document', () => {
    render(<p>left over</p>)

    expect(screen.getByText('left over')).toBeInTheDocument()
  })

  it('starts each test with an empty document', () => {
    expect(document.body).toBeEmptyDOMElement()
  })
})
