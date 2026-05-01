import { render, screen, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import type { ReactNode } from 'react'

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: ReactNode }) => (
    <div data-testid="r3f-canvas">{children}</div>
  ),
}))

vi.mock('@react-three/rapier', () => ({
  Physics: ({ children }: { children: ReactNode }) => <>{children}</>,
}))

import App from './App.tsx'

afterEach(cleanup)

describe('App', () => {
  it('renders the game canvas', () => {
    render(<App />)
    expect(screen.getByTestId('game-canvas')).toBeInTheDocument()
  })

  it('renders the R3F canvas inside the game container', () => {
    render(<App />)
    expect(screen.getByTestId('r3f-canvas')).toBeInTheDocument()
  })

  it('renders Tailwind-styled UI overlay', () => {
    render(<App />)
    const overlay = screen.getByTestId('ui-overlay')
    expect(overlay).toBeInTheDocument()
    expect(overlay).toHaveClass('absolute')
  })
})
