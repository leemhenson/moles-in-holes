import type { RefObject } from 'react'
import type { Vector3 } from 'three'
import { RigidBody, BallCollider, type RapierRigidBody } from '@react-three/rapier'

export const BALL_RADIUS = 0.3
export const BALL_SPAWN_HEIGHT = 2

const BALL_RESTITUTION = 0.5
const BALL_FRICTION = 0.8
const BALL_LINEAR_DAMPING = 0.3
const BALL_ANGULAR_DAMPING = 0.3

interface BallProps {
  tee: Vector3
  bodyRef?: RefObject<RapierRigidBody | null>
}

export function Ball({ tee, bodyRef }: BallProps) {
  return (
    <RigidBody
      ref={bodyRef}
      type="dynamic"
      position={[tee.x, tee.y + BALL_SPAWN_HEIGHT, tee.z]}
      ccd
      linearDamping={BALL_LINEAR_DAMPING}
      angularDamping={BALL_ANGULAR_DAMPING}
      colliders={false}
    >
      <BallCollider
        args={[BALL_RADIUS]}
        restitution={BALL_RESTITUTION}
        friction={BALL_FRICTION}
      />
      <mesh>
        <sphereGeometry args={[BALL_RADIUS, 16, 16]} />
        <meshLambertMaterial color="white" />
      </mesh>
    </RigidBody>
  )
}
