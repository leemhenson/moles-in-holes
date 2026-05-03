import { render, screen, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import type { ReactNode, Ref } from 'react'
import { Vector3 } from 'three'

let capturedControlsProps: Record<string, unknown> = {}
let capturedFrameCallback: ((state: unknown, delta: number) => void) | null = null
let mockControlsRef: Record<string, unknown> | null = null

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: ReactNode }) => (
    <div data-testid="r3f-canvas">{children}</div>
  ),
  useFrame: (cb: (state: unknown, delta: number) => void) => {
    capturedFrameCallback = cb
  },
}))

vi.mock('@react-three/drei', () => ({
  OrbitControls: ({ ref, ...props }: { ref?: Ref<unknown> } & Record<string, unknown>) => {
    capturedControlsProps = props
    if (ref && typeof ref === 'object' && 'current' in ref) {
      (ref as { current: unknown }).current = mockControlsRef
    }
    return <div data-testid="orbit-controls" />
  },
}))

import {
  CameraController,
  MIN_POLAR_ANGLE,
  MAX_POLAR_ANGLE,
  MIN_DISTANCE,
  MAX_DISTANCE,
  REST_SPEED_THRESHOLD,
  TARGET_LERP_FACTOR,
  RESET_LERP_FACTOR,
  BEHIND_DISTANCE,
  BEHIND_HEIGHT,
} from './CameraController.tsx'

function createMockControls() {
  const target = new Vector3()
  const position = new Vector3(0, 50, 50)
  return {
    target,
    object: { position },
    update: vi.fn(),
  }
}

function createMockBody(pos: { x: number; y: number; z: number }, vel: { x: number; y: number; z: number }) {
  return {
    translation: () => pos,
    linvel: () => vel,
  }
}

describe('CameraController', () => {
  afterEach(() => {
    cleanup()
    capturedControlsProps = {}
    capturedFrameCallback = null
    mockControlsRef = null
  })

  it('constrains polar angle to a golf-appropriate band', () => {
    expect(MIN_POLAR_ANGLE).toBeGreaterThan(0)
    expect(MAX_POLAR_ANGLE).toBeLessThan(Math.PI / 2)
    expect(MIN_POLAR_ANGLE).toBeLessThan(MAX_POLAR_ANGLE)
  })

  it('constrains zoom distance', () => {
    expect(MIN_DISTANCE).toBeGreaterThan(0)
    expect(MAX_DISTANCE).toBeGreaterThan(MIN_DISTANCE)
  })

  it('exports a positive rest speed threshold', () => {
    expect(REST_SPEED_THRESHOLD).toBeGreaterThan(0)
  })

  it('renders OrbitControls with polar angle constraints', () => {
    const ballRef = { current: null }
    render(
      <CameraController ballRef={ballRef} pinPosition={new Vector3(0, 0, -100)} />
    )
    expect(screen.getByTestId('orbit-controls')).toBeInTheDocument()
    expect(capturedControlsProps.minPolarAngle).toBe(MIN_POLAR_ANGLE)
    expect(capturedControlsProps.maxPolarAngle).toBe(MAX_POLAR_ANGLE)
  })

  it('renders OrbitControls with zoom constraints', () => {
    const ballRef = { current: null }
    render(
      <CameraController ballRef={ballRef} pinPosition={new Vector3(0, 0, -100)} />
    )
    expect(capturedControlsProps.minDistance).toBe(MIN_DISTANCE)
    expect(capturedControlsProps.maxDistance).toBe(MAX_DISTANCE)
  })

  it('disables panning', () => {
    const ballRef = { current: null }
    render(
      <CameraController ballRef={ballRef} pinPosition={new Vector3(0, 0, -100)} />
    )
    expect(capturedControlsProps.enablePan).toBe(false)
  })

  it('lerps camera target toward ball position each frame', () => {
    const controls = createMockControls()
    mockControlsRef = controls
    const body = createMockBody({ x: 20, y: 5, z: -40 }, { x: 5, y: 0, z: 5 })
    const ballRef = { current: body }
    render(
      <CameraController ballRef={ballRef as never} pinPosition={new Vector3(0, 0, -100)} />
    )
    expect(capturedFrameCallback).not.toBeNull()
    capturedFrameCallback!(null, 1 / 60)

    expect(controls.target.x).toBeCloseTo(20 * TARGET_LERP_FACTOR)
    expect(controls.target.y).toBeCloseTo(5 * TARGET_LERP_FACTOR)
    expect(controls.target.z).toBeCloseTo(-40 * TARGET_LERP_FACTOR)
    expect(controls.update).toHaveBeenCalled()
  })

  it('does not reset camera while ball is in flight', () => {
    const controls = createMockControls()
    const startPos = controls.object.position.clone()
    mockControlsRef = controls
    const body = createMockBody({ x: 20, y: 10, z: -40 }, { x: 10, y: 5, z: 10 })
    const ballRef = { current: body }
    render(
      <CameraController ballRef={ballRef as never} pinPosition={new Vector3(0, 0, -100)} />
    )
    capturedFrameCallback!(null, 1 / 60)

    expect(controls.object.position.x).toBe(startPos.x)
    expect(controls.object.position.y).toBe(startPos.y)
    expect(controls.object.position.z).toBe(startPos.z)
  })

  it('triggers camera reset when ball transitions from in-flight to at-rest', () => {
    const controls = createMockControls()
    mockControlsRef = controls
    const fastBody = createMockBody({ x: 20, y: 5, z: -40 }, { x: 10, y: 0, z: 10 })
    const ballRef = { current: fastBody }
    render(
      <CameraController ballRef={ballRef as never} pinPosition={new Vector3(0, 0, -100)} />
    )

    capturedFrameCallback!(null, 1 / 60)
    const posAfterFlight = controls.object.position.clone()

    const slowBody = createMockBody({ x: 20, y: 5, z: -40 }, { x: 0, y: 0, z: 0 })
    ballRef.current = slowBody as never
    capturedFrameCallback!(null, 1 / 60)

    expect(controls.object.position.x).not.toBe(posAfterFlight.x)
    expect(controls.object.position.y).not.toBe(posAfterFlight.y)
  })

  it('positions reset camera behind ball relative to pin', () => {
    const controls = createMockControls()
    mockControlsRef = controls
    const pinPosition = new Vector3(0, 0, -100)
    const ballPos = { x: 20, y: 5, z: -40 }
    const fastBody = createMockBody(ballPos, { x: 10, y: 0, z: 10 })
    const ballRef = { current: fastBody }
    render(
      <CameraController ballRef={ballRef as never} pinPosition={pinPosition} />
    )

    capturedFrameCallback!(null, 1 / 60)

    const slowBody = createMockBody(ballPos, { x: 0, y: 0, z: 0 })
    ballRef.current = slowBody as never
    capturedFrameCallback!(null, 1 / 60)

    const dirX = ballPos.x - pinPosition.x
    const dirZ = ballPos.z - pinPosition.z
    const len = Math.sqrt(dirX * dirX + dirZ * dirZ)
    const expectedX = ballPos.x + (dirX / len) * BEHIND_DISTANCE
    const expectedZ = ballPos.z + (dirZ / len) * BEHIND_DISTANCE
    const expectedY = ballPos.y + BEHIND_HEIGHT

    expect(controls.object.position.x).toBeCloseTo(
      0 + (expectedX - 0) * RESET_LERP_FACTOR,
      3
    )
    expect(controls.object.position.y).toBeCloseTo(
      50 + (expectedY - 50) * RESET_LERP_FACTOR,
      3
    )
    expect(controls.object.position.z).toBeCloseTo(
      50 + (expectedZ - 50) * RESET_LERP_FACTOR,
      3
    )
  })

  it('exports sensible behind-ball reset constants', () => {
    expect(BEHIND_DISTANCE).toBeGreaterThan(0)
    expect(BEHIND_HEIGHT).toBeGreaterThan(0)
    expect(TARGET_LERP_FACTOR).toBeGreaterThan(0)
    expect(TARGET_LERP_FACTOR).toBeLessThan(1)
    expect(RESET_LERP_FACTOR).toBeGreaterThan(0)
    expect(RESET_LERP_FACTOR).toBeLessThan(1)
  })
})
