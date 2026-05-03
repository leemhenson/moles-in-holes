import type { Vector3 } from 'three'
import { RigidBody, CapsuleCollider, BallCollider } from '@react-three/rapier'

export const TREE_TRUNK_HEIGHT = 3
export const TREE_TRUNK_RADIUS = 0.4
export const TREE_CANOPY_HEIGHT = 4
export const TREE_CANOPY_RADIUS = 2.5

export const ROCK_RADIUS = 1.5

const TREE_COLLIDER_HALF_HEIGHT = 2
const TREE_COLLIDER_RADIUS = 1.2
const OBSTACLE_RESTITUTION = 0.3
const OBSTACLE_FRICTION = 0.6

interface ObstacleProps {
  position: Vector3
}

function Tree({ position }: ObstacleProps) {
  const treeHeight = TREE_TRUNK_HEIGHT + TREE_CANOPY_HEIGHT
  return (
    <RigidBody type="fixed" position={[position.x, position.y, position.z]} colliders={false}>
      <CapsuleCollider
        args={[TREE_COLLIDER_HALF_HEIGHT, TREE_COLLIDER_RADIUS]}
        position={[0, treeHeight / 2, 0]}
        restitution={OBSTACLE_RESTITUTION}
        friction={OBSTACLE_FRICTION}
      />
      <group>
        <mesh position={[0, TREE_TRUNK_HEIGHT / 2, 0]}>
          <cylinderGeometry args={[TREE_TRUNK_RADIUS, TREE_TRUNK_RADIUS, TREE_TRUNK_HEIGHT, 6]} />
          <meshLambertMaterial color="#8B4513" flatShading />
        </mesh>
        <mesh position={[0, TREE_TRUNK_HEIGHT + TREE_CANOPY_HEIGHT / 2, 0]}>
          <coneGeometry args={[TREE_CANOPY_RADIUS, TREE_CANOPY_HEIGHT, 6]} />
          <meshLambertMaterial color="#228B22" flatShading />
        </mesh>
      </group>
    </RigidBody>
  )
}

function Rock({ position }: ObstacleProps) {
  return (
    <RigidBody type="fixed" position={[position.x, position.y, position.z]} colliders={false}>
      <BallCollider
        args={[ROCK_RADIUS]}
        position={[0, ROCK_RADIUS, 0]}
        restitution={OBSTACLE_RESTITUTION}
        friction={OBSTACLE_FRICTION}
      />
      <mesh position={[0, ROCK_RADIUS, 0]}>
        <icosahedronGeometry args={[ROCK_RADIUS, 1]} />
        <meshLambertMaterial color="#888888" flatShading />
      </mesh>
    </RigidBody>
  )
}

interface ObstaclesProps {
  obstacles: Vector3[]
}

export function Obstacles({ obstacles }: ObstaclesProps) {
  return (
    <>
      {obstacles.map((pos, i) =>
        i % 3 === 0 ? (
          <Rock key={i} position={pos} />
        ) : (
          <Tree key={i} position={pos} />
        ),
      )}
    </>
  )
}
