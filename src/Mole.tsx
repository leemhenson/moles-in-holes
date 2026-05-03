import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import type { RapierRigidBody } from '@react-three/rapier'
import type { Group } from 'three'
import { Vector3 } from 'three'

export const MOLE_BODY_RADIUS = 1.0
export const MOLE_HEAD_RADIUS = 0.7
export const MOLE_SNOUT_RADIUS = 0.25
export const MOLE_SNOUT_LENGTH = 0.5
export const MOLE_ARM_RADIUS = 0.2
export const MOLE_ARM_LENGTH = 0.8
export const MOLE_OFFSET = 1.5

const BODY_COLOR = '#8B6914'
const HEAD_COLOR = '#9B7924'
const SNOUT_COLOR = '#FFB6C1'
const CLAW_COLOR = '#5C4033'
const CLUB_SHAFT_COLOR = '#654321'
const CLUB_HEAD_COLOR = '#888888'

const BODY_Y = MOLE_BODY_RADIUS
const HEAD_Y = MOLE_BODY_RADIUS * 2 + MOLE_HEAD_RADIUS * 0.3
const SNOUT_Y = HEAD_Y
const SNOUT_Z = -(MOLE_HEAD_RADIUS + MOLE_SNOUT_LENGTH * 0.4)
const ARM_Y = MOLE_BODY_RADIUS * 1.2
const CLAW_LENGTH = 0.15
const CLAW_RADIUS = 0.04

interface MoleProps {
  ballRef: RefObject<RapierRigidBody | null>
  pinPosition: Vector3
}

const _ballPos = new Vector3()
const _toPin = new Vector3()

export function Mole({ ballRef, pinPosition }: MoleProps) {
  const groupRef = useRef<Group>(null)

  useFrame(() => {
    const body = ballRef.current
    const group = groupRef.current
    if (!body || !group) return

    const pos = body.translation()
    _ballPos.set(pos.x, pos.y, pos.z)

    _toPin.set(pinPosition.x - pos.x, 0, pinPosition.z - pos.z).normalize()

    const perpX = _toPin.z
    const perpZ = -_toPin.x

    group.position.set(
      _ballPos.x + perpX * MOLE_OFFSET,
      _ballPos.y,
      _ballPos.z + perpZ * MOLE_OFFSET,
    )

    group.rotation.y = Math.atan2(_toPin.x, _toPin.z)
  })

  return (
    <group ref={groupRef} data-testid="mole-group">
      <mesh data-testid="mole-body" position={[0, BODY_Y, 0]}>
        <sphereGeometry args={[MOLE_BODY_RADIUS, 8, 6]} />
        <meshLambertMaterial color={BODY_COLOR} flatShading />
      </mesh>

      <mesh data-testid="mole-head" position={[0, HEAD_Y, 0]}>
        <sphereGeometry args={[MOLE_HEAD_RADIUS, 8, 6]} />
        <meshLambertMaterial color={HEAD_COLOR} flatShading />
      </mesh>

      <mesh
        data-testid="mole-snout"
        position={[0, SNOUT_Y, SNOUT_Z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <coneGeometry args={[MOLE_SNOUT_RADIUS, MOLE_SNOUT_LENGTH, 6]} />
        <meshLambertMaterial color={SNOUT_COLOR} flatShading />
      </mesh>

      <mesh
        data-testid="mole-arm"
        position={[-(MOLE_BODY_RADIUS + MOLE_ARM_LENGTH / 2), ARM_Y, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[MOLE_ARM_RADIUS, MOLE_ARM_RADIUS, MOLE_ARM_LENGTH, 6]} />
        <meshLambertMaterial color={BODY_COLOR} flatShading />
      </mesh>

      {[-0.12, 0, 0.12].map((zOff, i) => (
        <mesh
          key={`left-claw-${i}`}
          data-testid="mole-claw"
          position={[-(MOLE_BODY_RADIUS + MOLE_ARM_LENGTH + CLAW_LENGTH / 2), ARM_Y, zOff]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <coneGeometry args={[CLAW_RADIUS, CLAW_LENGTH, 4]} />
          <meshLambertMaterial color={CLAW_COLOR} flatShading />
        </mesh>
      ))}

      <mesh
        data-testid="mole-arm"
        position={[MOLE_BODY_RADIUS + MOLE_ARM_LENGTH / 2, ARM_Y, 0]}
        rotation={[0, 0, -Math.PI / 2]}
      >
        <cylinderGeometry args={[MOLE_ARM_RADIUS, MOLE_ARM_RADIUS, MOLE_ARM_LENGTH, 6]} />
        <meshLambertMaterial color={BODY_COLOR} flatShading />
      </mesh>

      {[-0.12, 0, 0.12].map((zOff, i) => (
        <mesh
          key={`right-claw-${i}`}
          data-testid="mole-claw"
          position={[MOLE_BODY_RADIUS + MOLE_ARM_LENGTH + CLAW_LENGTH / 2, ARM_Y, zOff]}
          rotation={[0, 0, -Math.PI / 2]}
        >
          <coneGeometry args={[CLAW_RADIUS, CLAW_LENGTH, 4]} />
          <meshLambertMaterial color={CLAW_COLOR} flatShading />
        </mesh>
      ))}

      <mesh
        data-testid="mole-club-shaft"
        position={[MOLE_BODY_RADIUS + MOLE_ARM_LENGTH + 0.1, ARM_Y, -0.6]}
        rotation={[0.3, 0, 0]}
      >
        <cylinderGeometry args={[0.06, 0.06, 1.5, 6]} />
        <meshLambertMaterial color={CLUB_SHAFT_COLOR} flatShading />
      </mesh>

      <mesh
        data-testid="mole-club-head"
        position={[MOLE_BODY_RADIUS + MOLE_ARM_LENGTH + 0.1, ARM_Y - 0.7, -1.0]}
      >
        <boxGeometry args={[0.3, 0.2, 0.5]} />
        <meshLambertMaterial color={CLUB_HEAD_COLOR} flatShading />
      </mesh>
    </group>
  )
}
