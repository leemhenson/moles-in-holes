import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import type { ReactNode } from 'react'

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: ReactNode }) => (
    <div data-testid="r3f-canvas">{children}</div>
  ),
}))

vi.mock('./CameraController.tsx', () => ({
  CameraController: () => <div data-testid="camera-controller" />,
}))

vi.mock('./Mole.tsx', () => ({
  Mole: () => <div data-testid="mole" />,
}))

vi.mock('@react-three/rapier', () => ({
  Physics: ({ children }: { children: ReactNode }) => (
    <div data-testid="physics">{children}</div>
  ),
  RigidBody: ({ children }: { children: ReactNode }) => (
    <div data-testid="rigid-body">{children}</div>
  ),
  BallCollider: () => <div data-testid="ball-collider" />,
  CapsuleCollider: () => <div data-testid="capsule-collider" />,
  MeshCollider: ({ children }: { children: ReactNode }) => (
    <div data-testid="mesh-collider">{children}</div>
  ),
}))

import App from './App.tsx'
import { encodeSeed } from './seed.ts'

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
  })

  afterEach(cleanup)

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

  it('displays the current seed', () => {
    render(<App />)
    expect(screen.getByTestId('seed-display')).toBeInTheDocument()
    expect(screen.getByTestId('seed-display').textContent).toMatch(/Seed: .+ \(Par [345]\)/)
  })

  it('reads seed from URL on load', () => {
    const encoded = encodeSeed({ par: 4, seed: 12345 })
    window.history.replaceState({}, '', `/?seed=${encoded}`)
    render(<App />)
    expect(screen.getByTestId('seed-display').textContent).toContain(encoded)
    expect(screen.getByTestId('seed-display').textContent).toContain('Par 4')
  })

  it('writes seed to URL on load when none exists', () => {
    render(<App />)
    const url = new URL(window.location.href)
    expect(url.searchParams.get('seed')).toBeTruthy()
  })

  it('renders Physics wrapper in the scene', () => {
    render(<App />)
    expect(screen.getByTestId('physics')).toBeInTheDocument()
  })

  it('renders ball colliders (golf ball + rock obstacles)', () => {
    render(<App />)
    const colliders = screen.getAllByTestId('ball-collider')
    expect(colliders.length).toBeGreaterThanOrEqual(1)
  })

  it('renders tree obstacles with capsule colliders in the physics scene', () => {
    render(<App />)
    const physics = screen.getByTestId('physics')
    const capsules = physics.querySelectorAll('[data-testid="capsule-collider"]')
    expect(capsules.length).toBeGreaterThan(0)
  })

  it('renders CameraController in the scene', () => {
    render(<App />)
    expect(screen.getByTestId('camera-controller')).toBeInTheDocument()
  })

  it('renders Mole in the scene', () => {
    render(<App />)
    expect(screen.getByTestId('mole')).toBeInTheDocument()
  })

  it('updates URL when New Hole is clicked', () => {
    render(<App />)
    const initialSeed = new URL(window.location.href).searchParams.get('seed')
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.5)
    fireEvent.click(screen.getByTestId('new-hole-button'))
    const newSeed = new URL(window.location.href).searchParams.get('seed')
    expect(newSeed).toBeTruthy()
    expect(newSeed).not.toBe(initialSeed)
    vi.restoreAllMocks()
  })
})
