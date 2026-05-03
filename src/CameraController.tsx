import { useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { RapierRigidBody } from '@react-three/rapier'
import { Vector3 } from 'three'

export const MIN_POLAR_ANGLE = Math.PI / 6
export const MAX_POLAR_ANGLE = Math.PI / 2.4
export const MIN_DISTANCE = 8
export const MAX_DISTANCE = 120
export const REST_SPEED_THRESHOLD = 0.5
export const TARGET_LERP_FACTOR = 0.05
export const RESET_LERP_FACTOR = 0.02
export const BEHIND_DISTANCE = 25
export const BEHIND_HEIGHT = 12

interface CameraControllerProps {
  ballRef: RefObject<RapierRigidBody | null>
  pinPosition: Vector3
}

const _ballPos = new Vector3()
const _desiredCamPos = new Vector3()
const _dirFromPin = new Vector3()

export function CameraController({ ballRef, pinPosition }: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const wasInFlight = useRef(false)
  const resetTarget = useRef<Vector3 | null>(null)

  useFrame(() => {
    const body = ballRef.current
    const controls = controlsRef.current
    if (!body || !controls) return

    const pos = body.translation()
    const vel = body.linvel()
    const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y + vel.z * vel.z)
    const inFlight = speed > REST_SPEED_THRESHOLD

    _ballPos.set(pos.x, pos.y, pos.z)
    controls.target.lerp(_ballPos, TARGET_LERP_FACTOR)

    if (wasInFlight.current && !inFlight) {
      _dirFromPin.set(pos.x - pinPosition.x, 0, pos.z - pinPosition.z).normalize()
      resetTarget.current = new Vector3(
        pos.x + _dirFromPin.x * BEHIND_DISTANCE,
        pos.y + BEHIND_HEIGHT,
        pos.z + _dirFromPin.z * BEHIND_DISTANCE
      )
    }

    if (!inFlight && resetTarget.current) {
      _desiredCamPos.copy(resetTarget.current)
      controls.object.position.lerp(_desiredCamPos, RESET_LERP_FACTOR)

      if (controls.object.position.distanceTo(resetTarget.current) < 0.5) {
        resetTarget.current = null
      }
    }

    wasInFlight.current = inFlight
    controls.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      minPolarAngle={MIN_POLAR_ANGLE}
      maxPolarAngle={MAX_POLAR_ANGLE}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      enablePan={false}
    />
  )
}
