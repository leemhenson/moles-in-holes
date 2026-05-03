import { render, screen, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import type { ReactNode } from 'react'
import { Vector3 } from 'three'

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: ReactNode }) => (
    <div data-testid="r3f-canvas">{children}</div>
  ),
}))

vi.mock('@react-three/rapier', () => ({
  RigidBody: ({ children, ...props }: { children: ReactNode } & Record<string, unknown>) => (
    <div
      data-testid="obstacle-rigid-body"
      data-type={props.type}
      data-position={JSON.stringify(props.position)}
    >
      {children}
    </div>
  ),
  CapsuleCollider: (props: Record<string, unknown>) => (
    <div data-testid="capsule-collider" data-args={JSON.stringify(props.args)} />
  ),
  BallCollider: (props: Record<string, unknown>) => (
    <div data-testid="obstacle-ball-collider" data-args={JSON.stringify(props.args)} />
  ),
}))

import {
  Obstacles,
  TREE_TRUNK_HEIGHT,
  TREE_TRUNK_RADIUS,
  TREE_CANOPY_HEIGHT,
  TREE_CANOPY_RADIUS,
  ROCK_RADIUS,
} from './Obstacles.tsx'

const THREE_OBSTACLES = [
  new Vector3(50, 2, 30),
  new Vector3(-40, 1, 60),
  new Vector3(20, 3, -50),
]

describe('Obstacles', () => {
  afterEach(cleanup)

  it('renders one rigid body per obstacle position', () => {
    render(<Obstacles obstacles={THREE_OBSTACLES} />)
    const bodies = screen.getAllByTestId('obstacle-rigid-body')
    expect(bodies).toHaveLength(3)
  })

  it('all rigid bodies are fixed (static)', () => {
    render(<Obstacles obstacles={THREE_OBSTACLES} />)
    const bodies = screen.getAllByTestId('obstacle-rigid-body')
    for (const body of bodies) {
      expect(body.dataset.type).toBe('fixed')
    }
  })

  it('positions rigid bodies at obstacle coordinates', () => {
    render(<Obstacles obstacles={THREE_OBSTACLES} />)
    const bodies = screen.getAllByTestId('obstacle-rigid-body')
    for (let i = 0; i < THREE_OBSTACLES.length; i++) {
      const pos = JSON.parse(bodies[i].dataset.position!)
      expect(pos[0]).toBe(THREE_OBSTACLES[i].x)
      expect(pos[1]).toBe(THREE_OBSTACLES[i].y)
      expect(pos[2]).toBe(THREE_OBSTACLES[i].z)
    }
  })

  it('splits obstacles into rocks (index % 3 === 0) and trees (rest)', () => {
    render(<Obstacles obstacles={THREE_OBSTACLES} />)
    const capsules = screen.getAllByTestId('capsule-collider')
    const balls = screen.getAllByTestId('obstacle-ball-collider')
    expect(balls).toHaveLength(1)
    expect(capsules).toHaveLength(2)
  })

  it('renders nothing for empty obstacles array', () => {
    const { container } = render(<Obstacles obstacles={[]} />)
    expect(container.innerHTML).toBe('')
  })

  it('tree capsule collider has positive dimensions', () => {
    render(<Obstacles obstacles={[new Vector3(0, 0, 0), new Vector3(10, 0, 10)]} />)
    const capsule = screen.getAllByTestId('capsule-collider')[0]
    const args = JSON.parse(capsule.dataset.args!)
    expect(args[0]).toBeGreaterThan(0)
    expect(args[1]).toBeGreaterThan(0)
  })

  it('rock ball collider has positive radius', () => {
    render(<Obstacles obstacles={[new Vector3(0, 0, 0)]} />)
    const ball = screen.getByTestId('obstacle-ball-collider')
    const args = JSON.parse(ball.dataset.args!)
    expect(args[0]).toBeGreaterThan(0)
  })

  it('exports positive tree dimension constants', () => {
    expect(TREE_TRUNK_HEIGHT).toBeGreaterThan(0)
    expect(TREE_TRUNK_RADIUS).toBeGreaterThan(0)
    expect(TREE_CANOPY_HEIGHT).toBeGreaterThan(0)
    expect(TREE_CANOPY_RADIUS).toBeGreaterThan(0)
  })

  it('exports a positive rock radius', () => {
    expect(ROCK_RADIUS).toBeGreaterThan(0)
  })
})
