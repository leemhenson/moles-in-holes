import type { ZoneType } from './terrain.ts'

export const ZONE_COLORS: Record<ZoneType, [number, number, number]> = {
  fairway: [0.31, 0.78, 0.31],
  rough: [0.18, 0.55, 0.18],
  sand: [0.92, 0.85, 0.55],
  water: [0.25, 0.52, 0.82],
  green: [0.40, 0.90, 0.40],
}

export function buildZoneColors(zoneMap: ZoneType[]): Float32Array {
  const colors = new Float32Array(zoneMap.length * 9)
  for (let i = 0; i < zoneMap.length; i++) {
    const [r, g, b] = ZONE_COLORS[zoneMap[i]]
    const offset = i * 9
    for (let v = 0; v < 3; v++) {
      colors[offset + v * 3] = r
      colors[offset + v * 3 + 1] = g
      colors[offset + v * 3 + 2] = b
    }
  }
  return colors
}
