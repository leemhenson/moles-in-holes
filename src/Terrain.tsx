import { useEffect } from 'react'
import { Float32BufferAttribute } from 'three'
import type { HoleData } from './terrain.ts'
import { buildZoneColors } from './zone-colors.ts'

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
    <mesh geometry={holeData.geometry}>
      <meshLambertMaterial vertexColors flatShading />
    </mesh>
  )
}
