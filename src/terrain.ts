import { Vector3, BufferGeometry, Float32BufferAttribute } from 'three'
import { mulberry32 } from './prng.ts'

export type ZoneType = 'fairway' | 'rough' | 'sand' | 'water' | 'green'

export interface HoleData {
  geometry: BufferGeometry
  zoneMap: ZoneType[]
  spline: Vector3[]
  tee: Vector3
  pin: Vector3
  obstacles: Vector3[]
}

const GRID_SIZE = 65
const CELL_SIZE = 5
const TERRAIN_EXTENT = (GRID_SIZE - 1) * CELL_SIZE
const HALF_EXTENT = TERRAIN_EXTENT / 2

const FAIRWAY_WIDTH = 15
const GREEN_RADIUS = 12
const WATER_LEVEL = -4
const HEIGHT_SCALE = 12
const NOISE_GRID_SIZE = 16
const NOISE_OCTAVES = 4

const PAR_CONFIG = {
  3: { minDist: 60, maxDist: 100, waypoints: 0 },
  4: { minDist: 130, maxDist: 200, waypoints: 1 },
  5: { minDist: 220, maxDist: 280, waypoints: 2 },
} as const

export function generateHole(seed: number, par: 3 | 4 | 5): HoleData {
  const rng = mulberry32(seed)

  const controlPoints = generateFairwayPath(rng, par)
  const noiseGrids = generateNoiseGrids(rng)
  const heights = generateHeightmap(noiseGrids, controlPoints, rng)

  const tee = controlPoints[0].clone()
  const pin = controlPoints[controlPoints.length - 1].clone()
  tee.y = sampleHeight(tee.x, tee.z, heights)
  pin.y = sampleHeight(pin.x, pin.z, heights)
  for (const p of controlPoints) {
    p.y = sampleHeight(p.x, p.z, heights)
  }

  const { geometry, faceCenters } = buildGeometry(heights)
  const zoneMap = assignZones(faceCenters, controlPoints, pin, rng)
  const obstacles = placeObstacles(rng, faceCenters, zoneMap, controlPoints)

  return { geometry, zoneMap, spline: controlPoints, tee, pin, obstacles }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function generateFairwayPath(rng: () => number, par: 3 | 4 | 5): Vector3[] {
  const config = PAR_CONFIG[par]
  const distance = config.minDist + rng() * (config.maxDist - config.minDist)

  const teeX = (rng() - 0.5) * 20
  const pinX = (rng() - 0.5) * 20
  const teeZ = -distance / 2
  const pinZ = distance / 2

  const usableX = HALF_EXTENT - 30

  const points: Vector3[] = [new Vector3(teeX, 0, teeZ)]

  if (config.waypoints >= 1) {
    const t = 0.4 + rng() * 0.2
    const direction = rng() > 0.5 ? 1 : -1
    const offset = direction * (30 + rng() * 30)
    const x = Math.max(-usableX, Math.min(usableX, lerp(teeX, pinX, t) + offset))
    points.push(new Vector3(x, 0, lerp(teeZ, pinZ, t)))
  }

  if (config.waypoints >= 2) {
    const t = 0.65 + rng() * 0.15
    const prevPoint = points[points.length - 1]
    const straightX = lerp(teeX, pinX, t)
    const prevDirection = Math.sign(prevPoint.x - straightX)
    const offset = -prevDirection * (25 + rng() * 25)
    const x = Math.max(-usableX, Math.min(usableX, straightX + offset))
    points.push(new Vector3(x, 0, lerp(teeZ, pinZ, t)))
  }

  points.push(new Vector3(pinX, 0, pinZ))
  return points
}

function generateNoiseGrids(rng: () => number): number[][][] {
  const grids: number[][][] = []
  for (let i = 0; i < NOISE_OCTAVES; i++) {
    const grid: number[][] = []
    for (let z = 0; z < NOISE_GRID_SIZE; z++) {
      grid[z] = []
      for (let x = 0; x < NOISE_GRID_SIZE; x++) {
        grid[z][x] = rng() * 2 - 1
      }
    }
    grids.push(grid)
  }
  return grids
}

function sampleNoise(nx: number, nz: number, grid: number[][]): number {
  const size = grid.length
  const wx = ((nx % size) + size) % size
  const wz = ((nz % size) + size) % size
  const x0 = Math.floor(wx)
  const z0 = Math.floor(wz)
  const x1 = (x0 + 1) % size
  const z1 = (z0 + 1) % size
  const fx = wx - x0
  const fz = wz - z0
  const sx = fx * fx * (3 - 2 * fx)
  const sz = fz * fz * (3 - 2 * fz)
  return lerp(
    lerp(grid[z0][x0], grid[z0][x1], sx),
    lerp(grid[z1][x0], grid[z1][x1], sx),
    sz,
  )
}

function fractalNoise(nx: number, nz: number, grids: number[][][]): number {
  let value = 0
  let amplitude = 1
  let frequency = 1
  let totalAmplitude = 0
  for (const grid of grids) {
    value += sampleNoise(nx * frequency, nz * frequency, grid) * amplitude
    totalAmplitude += amplitude
    amplitude *= 0.5
    frequency *= 2
  }
  return value / totalAmplitude
}

function distanceToSegment(
  px: number, pz: number,
  ax: number, az: number,
  bx: number, bz: number,
): number {
  const dx = bx - ax
  const dz = bz - az
  const lenSq = dx * dx + dz * dz
  if (lenSq === 0) return Math.sqrt((px - ax) ** 2 + (pz - az) ** 2)
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq))
  const projX = ax + t * dx
  const projZ = az + t * dz
  return Math.sqrt((px - projX) ** 2 + (pz - projZ) ** 2)
}

function distanceToPolyline(px: number, pz: number, points: Vector3[]): number {
  let minDist = Infinity
  for (let i = 0; i < points.length - 1; i++) {
    const d = distanceToSegment(
      px, pz,
      points[i].x, points[i].z,
      points[i + 1].x, points[i + 1].z,
    )
    if (d < minDist) minDist = d
  }
  return minDist
}

function samplePolyline(points: Vector3[], t: number): Vector3 {
  if (points.length < 2) return points[0].clone()
  let totalLength = 0
  const segLengths: number[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x
    const dz = points[i + 1].z - points[i].z
    const len = Math.sqrt(dx * dx + dz * dz)
    segLengths.push(len)
    totalLength += len
  }
  const targetDist = t * totalLength
  let accum = 0
  for (let i = 0; i < segLengths.length; i++) {
    if (accum + segLengths[i] >= targetDist) {
      const segT = segLengths[i] === 0 ? 0 : (targetDist - accum) / segLengths[i]
      return new Vector3(
        lerp(points[i].x, points[i + 1].x, segT),
        lerp(points[i].y, points[i + 1].y, segT),
        lerp(points[i].z, points[i + 1].z, segT),
      )
    }
    accum += segLengths[i]
  }
  return points[points.length - 1].clone()
}

function sampleHeight(worldX: number, worldZ: number, heights: number[][]): number {
  const gx = (worldX + HALF_EXTENT) / CELL_SIZE
  const gz = (worldZ + HALF_EXTENT) / CELL_SIZE
  const x0 = Math.max(0, Math.min(GRID_SIZE - 2, Math.floor(gx)))
  const z0 = Math.max(0, Math.min(GRID_SIZE - 2, Math.floor(gz)))
  const fx = Math.max(0, Math.min(1, gx - x0))
  const fz = Math.max(0, Math.min(1, gz - z0))
  return lerp(
    lerp(heights[z0][x0], heights[z0][x0 + 1], fx),
    lerp(heights[z0 + 1][x0], heights[z0 + 1][x0 + 1], fx),
    fz,
  )
}

function generateHeightmap(
  noiseGrids: number[][][],
  fairwayPath: Vector3[],
  rng: () => number,
): number[][] {
  const heights: number[][] = []
  const pinPos = fairwayPath[fairwayPath.length - 1]
  const blendWidth = 20

  for (let gz = 0; gz < GRID_SIZE; gz++) {
    heights[gz] = []
    for (let gx = 0; gx < GRID_SIZE; gx++) {
      const worldX = gx * CELL_SIZE - HALF_EXTENT
      const worldZ = gz * CELL_SIZE - HALF_EXTENT

      let h = fractalNoise(gx / 8, gz / 8, noiseGrids) * HEIGHT_SCALE

      const distToFairway = distanceToPolyline(worldX, worldZ, fairwayPath)
      if (distToFairway < FAIRWAY_WIDTH) {
        h *= 0.1
      } else if (distToFairway < FAIRWAY_WIDTH + blendWidth) {
        const t = (distToFairway - FAIRWAY_WIDTH) / blendWidth
        h *= 0.1 + t * 0.9
      }

      const distToPin = Math.sqrt(
        (worldX - pinPos.x) ** 2 + (worldZ - pinPos.z) ** 2,
      )
      if (distToPin < GREEN_RADIUS) {
        h *= 0.05
      }

      heights[gz][gx] = h
    }
  }

  const numWaterHazards = 1 + Math.floor(rng() * 2)
  for (let i = 0; i < numWaterHazards; i++) {
    const t = 0.2 + rng() * 0.5
    const pathPoint = samplePolyline(fairwayPath, t)
    const angle = rng() * Math.PI * 2
    const dist = FAIRWAY_WIDTH + 5 + rng() * 20
    const hx = pathPoint.x + Math.cos(angle) * dist
    const hz = pathPoint.z + Math.sin(angle) * dist
    const radius = 8 + rng() * 10

    for (let gz = 0; gz < GRID_SIZE; gz++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const worldX = gx * CELL_SIZE - HALF_EXTENT
        const worldZ = gz * CELL_SIZE - HALF_EXTENT
        const d = Math.sqrt((worldX - hx) ** 2 + (worldZ - hz) ** 2)
        if (d < radius) {
          const falloff = 1 - d / radius
          heights[gz][gx] -= 8 * falloff * falloff
        }
      }
    }
  }

  return heights
}

function buildGeometry(heights: number[][]): {
  geometry: BufferGeometry
  faceCenters: Vector3[]
} {
  const positions: number[] = []
  const faceCenters: Vector3[] = []

  for (let gz = 0; gz < GRID_SIZE - 1; gz++) {
    for (let gx = 0; gx < GRID_SIZE - 1; gx++) {
      const x0 = gx * CELL_SIZE - HALF_EXTENT
      const x1 = (gx + 1) * CELL_SIZE - HALF_EXTENT
      const z0 = gz * CELL_SIZE - HALF_EXTENT
      const z1 = (gz + 1) * CELL_SIZE - HALF_EXTENT
      const h00 = heights[gz][gx]
      const h10 = heights[gz][gx + 1]
      const h01 = heights[gz + 1][gx]
      const h11 = heights[gz + 1][gx + 1]

      positions.push(x0, h00, z0, x1, h10, z0, x0, h01, z1)
      faceCenters.push(
        new Vector3(
          (x0 + x1 + x0) / 3,
          (h00 + h10 + h01) / 3,
          (z0 + z0 + z1) / 3,
        ),
      )

      positions.push(x1, h10, z0, x1, h11, z1, x0, h01, z1)
      faceCenters.push(
        new Vector3(
          (x1 + x1 + x0) / 3,
          (h10 + h11 + h01) / 3,
          (z0 + z1 + z1) / 3,
        ),
      )
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  return { geometry, faceCenters }
}

function assignZones(
  faceCenters: Vector3[],
  fairwayPath: Vector3[],
  pin: Vector3,
  rng: () => number,
): ZoneType[] {
  const numBunkers = 3 + Math.floor(rng() * 4)
  const bunkers: { x: number; z: number; radius: number }[] = []
  for (let i = 0; i < numBunkers; i++) {
    const t = rng()
    const pathPoint = samplePolyline(fairwayPath, t)
    const angle = rng() * Math.PI * 2
    const dist = FAIRWAY_WIDTH + rng() * 15
    bunkers.push({
      x: pathPoint.x + Math.cos(angle) * dist,
      z: pathPoint.z + Math.sin(angle) * dist,
      radius: 5 + rng() * 5,
    })
  }

  return faceCenters.map((center) => {
    const distToPin = Math.sqrt(
      (center.x - pin.x) ** 2 + (center.z - pin.z) ** 2,
    )
    if (distToPin < GREEN_RADIUS) return 'green'

    const distToFairway = distanceToPolyline(center.x, center.z, fairwayPath)
    if (distToFairway < FAIRWAY_WIDTH) return 'fairway'

    if (center.y < WATER_LEVEL) return 'water'

    for (const bunker of bunkers) {
      const d = Math.sqrt(
        (center.x - bunker.x) ** 2 + (center.z - bunker.z) ** 2,
      )
      if (d < bunker.radius) return 'sand'
    }

    return 'rough'
  })
}

function placeObstacles(
  rng: () => number,
  faceCenters: Vector3[],
  zoneMap: ZoneType[],
  fairwayPath: Vector3[],
): Vector3[] {
  const obstacles: Vector3[] = []
  const numObstacles = 10 + Math.floor(rng() * 15)

  for (let i = 0; i < numObstacles; i++) {
    let attempts = 0
    while (attempts < 30) {
      const idx = Math.floor(rng() * faceCenters.length)
      if (zoneMap[idx] === 'rough') {
        const center = faceCenters[idx]
        const distToFairway = distanceToPolyline(
          center.x,
          center.z,
          fairwayPath,
        )
        if (distToFairway > FAIRWAY_WIDTH + 5) {
          obstacles.push(center.clone())
          break
        }
      }
      attempts++
    }
  }

  return obstacles
}
