import { render, screen, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { createRef, type ReactNode, type Ref } from 'react'
import { Vector3 } from 'three'
import type { RapierRigidBody } from '@react-three/rapier'

let capturedRigidBodyRef: Ref<unknown> | undefined

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: ReactNode }) => (
    <div data-testid="r3f-canvas">{children}</div>
  ),
}))

vi.mock('@react-three/rapier', () => ({
  RigidBody: ({ children, ref, ...props }: { children: ReactNode; ref?: Ref<unknown> } & Record<string, unknown>) => {
    capturedRigidBodyRef = ref
    return (
      <div
        data-testid="ball-rigid-body"
        data-type={props.type}
        data-ccd={String(props.ccd)}
        data-position={JSON.stringify(props.position)}
      >
        {children}
      </div>
    )
  },
  BallCollider: (props: Record<string, unknown>) => (
    <div data-testid="ball-collider" data-args={JSON.stringify(props.args)} />
  ),
}))

import { Ball, BALL_RADIUS, BALL_SPAWN_HEIGHT } from './Ball.tsx'

describe('Ball', () => {
  afterEach(cleanup)

  it('renders a dynamic rigid body with CCD enabled', () => {
    render(<Ball tee={new Vector3(10, 2, -30)} />)
    const rigidBody = screen.getByTestId('ball-rigid-body')
    expect(rigidBody.dataset.type).toBe('dynamic')
    expect(rigidBody.dataset.ccd).toBe('true')
  })

  it('positions the ball above the tee', () => {
    const tee = new Vector3(10, 2, -30)
    render(<Ball tee={tee} />)
    const rigidBody = screen.getByTestId('ball-rigid-body')
    const position = JSON.parse(rigidBody.dataset.position!)
    expect(position[0]).toBe(tee.x)
    expect(position[1]).toBe(tee.y + BALL_SPAWN_HEIGHT)
    expect(position[2]).toBe(tee.z)
  })

  it('renders a ball collider with the configured radius', () => {
    render(<Ball tee={new Vector3(0, 0, 0)} />)
    const collider = screen.getByTestId('ball-collider')
    const args = JSON.parse(collider.dataset.args!)
    expect(args[0]).toBe(BALL_RADIUS)
  })

  it('exports a positive ball radius less than 1', () => {
    expect(BALL_RADIUS).toBeGreaterThan(0)
    expect(BALL_RADIUS).toBeLessThan(1)
  })

  it('exports a positive spawn height', () => {
    expect(BALL_SPAWN_HEIGHT).toBeGreaterThan(0)
  })

  it('forwards bodyRef to the RigidBody', () => {
    const ref = createRef<RapierRigidBody>()
    capturedRigidBodyRef = undefined
    render(<Ball tee={new Vector3(0, 0, 0)} bodyRef={ref} />)
    expect(capturedRigidBodyRef).toBe(ref)
  })
})
