import { useEffect } from 'react'
import { Float32BufferAttribute } from 'three'
import { RigidBody, MeshCollider } from '@react-three/rapier'
import type { HoleData } from './terrain.ts'
import { buildZoneColors } from './zone-colors.ts'

const TERRAIN_RESTITUTION = 0.4
const TERRAIN_FRICTION = 0.7

interface TerrainProps {
  holeData: HoleData
}

export function Terrain({ holeData }: TerrainProps) {
  useEffect(() => {
    const { geometry, zoneMap } = holeData
    const colors = buildZoneColors(zoneMap)
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  }, [holeData])

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      restitution={TERRAIN_RESTITUTION}
      friction={TERRAIN_FRICTION}
    >
      <MeshCollider type="trimesh">
        <mesh geometry={holeData.geometry}>
          <meshLambertMaterial vertexColors flatShading />
        </mesh>
      </MeshCollider>
    </RigidBody>
  )
}
