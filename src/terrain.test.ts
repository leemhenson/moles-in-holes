import { describe, it, expect } from 'vitest'
import { generateHole, type ZoneType } from './terrain.ts'

function pointToLineDistanceXZ(
  p: { x: number; z: number },
  a: { x: number; z: number },
  b: { x: number; z: number },
): number {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const len = Math.sqrt(dx * dx + dz * dz)
  if (len === 0) return Math.sqrt((p.x - a.x) ** 2 + (p.z - a.z) ** 2)
  return Math.abs(dx * (a.z - p.z) - dz * (a.x - p.x)) / len
}

describe('generateHole', () => {
  describe('determinism', () => {
    it('same seed and par produce identical output', () => {
      const a = generateHole(42, 4)
      const b = generateHole(42, 4)

      const posA = Array.from(a.geometry.getAttribute('position').array)
      const posB = Array.from(b.geometry.getAttribute('position').array)
      expect(posA).toEqual(posB)

      expect(a.zoneMap).toEqual(b.zoneMap)

      expect(a.tee.x).toBe(b.tee.x)
      expect(a.tee.y).toBe(b.tee.y)
      expect(a.tee.z).toBe(b.tee.z)
      expect(a.pin.x).toBe(b.pin.x)
      expect(a.pin.y).toBe(b.pin.y)
      expect(a.pin.z).toBe(b.pin.z)

      expect(a.spline.length).toBe(b.spline.length)
      for (let i = 0; i < a.spline.length; i++) {
        expect(a.spline[i].x).toBe(b.spline[i].x)
        expect(a.spline[i].y).toBe(b.spline[i].y)
        expect(a.spline[i].z).toBe(b.spline[i].z)
      }
    })

    it('different seeds produce different output', () => {
      const a = generateHole(42, 4)
      const b = generateHole(99, 4)
      const teesDiffer = a.tee.x !== b.tee.x || a.tee.z !== b.tee.z
      const pinsDiffer = a.pin.x !== b.pin.x || a.pin.z !== b.pin.z
      expect(teesDiffer || pinsDiffer).toBe(true)
    })
  })

  describe('tee and pin distance', () => {
    it.each([
      [3, 55, 110],
      [4, 125, 210],
      [5, 215, 290],
    ] as const)(
      'par %d: tee-pin XZ distance is in [%d, %d]',
      (par, minDist, maxDist) => {
        for (const seed of [0, 42, 12345, 999999]) {
          const hole = generateHole(seed, par)
          const xzDist = Math.sqrt(
            (hole.pin.x - hole.tee.x) ** 2 + (hole.pin.z - hole.tee.z) ** 2,
          )
          expect(xzDist).toBeGreaterThanOrEqual(minDist)
          expect(xzDist).toBeLessThanOrEqual(maxDist)
        }
      },
    )
  })

  describe('zone coverage', () => {
    const VALID_ZONES: ZoneType[] = [
      'fairway',
      'rough',
      'sand',
      'water',
      'green',
    ]

    it('every face has a valid zone type', () => {
      const hole = generateHole(42, 4)
      for (const zone of hole.zoneMap) {
        expect(VALID_ZONES).toContain(zone)
      }
    })

    it('zone map length matches face count', () => {
      const hole = generateHole(42, 4)
      const faceCount = hole.geometry.getAttribute('position').count / 3
      expect(hole.zoneMap.length).toBe(faceCount)
    })

    it('contains fairway, rough, and green zones', () => {
      const hole = generateHole(42, 4)
      const zoneSet = new Set(hole.zoneMap)
      expect(zoneSet.has('fairway')).toBe(true)
      expect(zoneSet.has('rough')).toBe(true)
      expect(zoneSet.has('green')).toBe(true)
    })
  })

  describe('fairway spline', () => {
    it.each([3, 4, 5] as const)(
      'par %d: spline start matches tee in XZ',
      (par) => {
        const hole = generateHole(42, par)
        expect(hole.spline[0].x).toBeCloseTo(hole.tee.x, 5)
        expect(hole.spline[0].z).toBeCloseTo(hole.tee.z, 5)
      },
    )

    it.each([3, 4, 5] as const)(
      'par %d: spline end matches pin in XZ',
      (par) => {
        const hole = generateHole(42, par)
        const last = hole.spline[hole.spline.length - 1]
        expect(last.x).toBeCloseTo(hole.pin.x, 5)
        expect(last.z).toBeCloseTo(hole.pin.z, 5)
      },
    )

    it('par 3 has 2 control points (straight)', () => {
      expect(generateHole(42, 3).spline.length).toBe(2)
    })

    it('par 4 has 3 control points (one dogleg)', () => {
      expect(generateHole(42, 4).spline.length).toBe(3)
    })

    it('par 5 has 4 control points (two doglegs)', () => {
      expect(generateHole(42, 5).spline.length).toBe(4)
    })
  })

  describe('par shape distinction', () => {
    it('par 4 dogleg deviates from straight tee-pin line', () => {
      const hole = generateHole(42, 4)
      const deviation = pointToLineDistanceXZ(
        hole.spline[1],
        hole.spline[0],
        hole.spline[2],
      )
      expect(deviation).toBeGreaterThan(10)
    })

    it('par 5 has intermediate points deviating from straight line', () => {
      const hole = generateHole(42, 5)
      const start = hole.spline[0]
      const end = hole.spline[hole.spline.length - 1]
      const dev1 = pointToLineDistanceXZ(hole.spline[1], start, end)
      const dev2 = pointToLineDistanceXZ(hole.spline[2], start, end)
      expect(Math.max(dev1, dev2)).toBeGreaterThan(10)
    })
  })

  describe('geometry', () => {
    it('has position and normal attributes', () => {
      const hole = generateHole(42, 3)
      expect(hole.geometry.getAttribute('position')).toBeDefined()
      expect(hole.geometry.getAttribute('normal')).toBeDefined()
    })

    it('all vertices are within terrain bounds', () => {
      const hole = generateHole(42, 4)
      const pos = hole.geometry.getAttribute('position')
      for (let i = 0; i < pos.count; i++) {
        expect(pos.getX(i)).toBeGreaterThanOrEqual(-160)
        expect(pos.getX(i)).toBeLessThanOrEqual(160)
        expect(pos.getZ(i)).toBeGreaterThanOrEqual(-160)
        expect(pos.getZ(i)).toBeLessThanOrEqual(160)
      }
    })
  })

  describe('obstacles', () => {
    it('returns obstacle placement points within terrain bounds', () => {
      const hole = generateHole(42, 4)
      expect(Array.isArray(hole.obstacles)).toBe(true)
      for (const obs of hole.obstacles) {
        expect(obs.x).toBeGreaterThanOrEqual(-160)
        expect(obs.x).toBeLessThanOrEqual(160)
        expect(obs.z).toBeGreaterThanOrEqual(-160)
        expect(obs.z).toBeLessThanOrEqual(160)
      }
    })
  })
})
