import { render, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import type { ReactNode } from 'react'
import { Vector3 } from 'three'

let capturedFrameCallback: ((state: unknown, delta: number) => void) | null = null

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: ReactNode }) => (
    <div data-testid="r3f-canvas">{children}</div>
  ),
  useFrame: (cb: (state: unknown, delta: number) => void) => {
    capturedFrameCallback = cb
  },
}))

import {
  Mole,
  MOLE_BODY_RADIUS,
  MOLE_HEAD_RADIUS,
  MOLE_SNOUT_RADIUS,
  MOLE_SNOUT_LENGTH,
  MOLE_ARM_RADIUS,
  MOLE_ARM_LENGTH,
  MOLE_OFFSET,
} from './Mole.tsx'

describe('Mole', () => {
  afterEach(() => {
    cleanup()
    capturedFrameCallback = null
  })

  it('exports positive body and head dimension constants', () => {
    expect(MOLE_BODY_RADIUS).toBeGreaterThan(0)
    expect(MOLE_HEAD_RADIUS).toBeGreaterThan(0)
    expect(MOLE_HEAD_RADIUS).toBeLessThan(MOLE_BODY_RADIUS)
  })

  it('exports positive snout, arm, and offset constants', () => {
    expect(MOLE_SNOUT_RADIUS).toBeGreaterThan(0)
    expect(MOLE_SNOUT_LENGTH).toBeGreaterThan(0)
    expect(MOLE_ARM_RADIUS).toBeGreaterThan(0)
    expect(MOLE_ARM_LENGTH).toBeGreaterThan(0)
    expect(MOLE_OFFSET).toBeGreaterThan(0)
  })

  it('renders a mole group', () => {
    const ballRef = { current: null }
    const { container } = render(
      <Mole ballRef={ballRef} pinPosition={new Vector3(0, 0, -100)} />
    )
    expect(container.querySelector('[data-testid="mole-group"]')).not.toBeNull()
  })

  it('renders body, head, snout, arms, claws, and club parts', () => {
    const ballRef = { current: null }
    render(
      <Mole ballRef={ballRef} pinPosition={new Vector3(0, 0, -100)} />
    )
    expect(document.querySelector('[data-testid="mole-body"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="mole-head"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="mole-snout"]')).not.toBeNull()
    expect(document.querySelectorAll('[data-testid="mole-arm"]')).toHaveLength(2)
    expect(document.querySelectorAll('[data-testid="mole-claw"]').length).toBeGreaterThanOrEqual(4)
    expect(document.querySelector('[data-testid="mole-club-shaft"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="mole-club-head"]')).not.toBeNull()
  })

  it('registers a useFrame callback', () => {
    const ballRef = { current: null }
    render(
      <Mole ballRef={ballRef} pinPosition={new Vector3(0, 0, -100)} />
    )
    expect(capturedFrameCallback).not.toBeNull()
  })

  it('does not error when ballRef is null', () => {
    const ballRef = { current: null }
    render(
      <Mole ballRef={ballRef} pinPosition={new Vector3(0, 0, -100)} />
    )
    capturedFrameCallback!(null, 1 / 60)
  })

  it('renders six claws total (three per arm)', () => {
    const ballRef = { current: null }
    render(
      <Mole ballRef={ballRef} pinPosition={new Vector3(0, 0, -100)} />
    )
    expect(document.querySelectorAll('[data-testid="mole-claw"]')).toHaveLength(6)
  })
})
