import { DoubleSide, Vector3 } from 'three'

interface FlagProps {
  position: Vector3
}

const POLE_HEIGHT = 3
const POLE_RADIUS = 0.08
const FLAG_WIDTH = 1.2
const FLAG_HEIGHT = 0.7

export function Flag({ position }: FlagProps) {
  return (
    <group position={[position.x, position.y, position.z]}>
      <mesh position={[0, POLE_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[POLE_RADIUS, POLE_RADIUS, POLE_HEIGHT, 6]} />
        <meshLambertMaterial color="#cccccc" />
      </mesh>

      <mesh position={[FLAG_WIDTH / 2, POLE_HEIGHT - FLAG_HEIGHT / 2, 0]}>
        <planeGeometry args={[FLAG_WIDTH, FLAG_HEIGHT]} />
        <meshLambertMaterial color="#ff2222" side={DoubleSide} />
      </mesh>
    </group>
  )
}
