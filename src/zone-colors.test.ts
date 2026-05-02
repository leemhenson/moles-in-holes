import { describe, it, expect } from 'vitest'
import { buildZoneColors, ZONE_COLORS } from './zone-colors.ts'
import type { ZoneType } from './terrain.ts'

describe('ZONE_COLORS', () => {
  it('has an entry for every zone type', () => {
    const zones: ZoneType[] = ['fairway', 'rough', 'sand', 'water', 'green']
    for (const zone of zones) {
      expect(ZONE_COLORS[zone]).toBeDefined()
      expect(ZONE_COLORS[zone]).toHaveLength(3)
    }
  })

  it('has distinct colors for each zone', () => {
    const keys = Object.keys(ZONE_COLORS) as ZoneType[]
    const colorStrings = keys.map((k) => ZONE_COLORS[k].join(','))
    expect(new Set(colorStrings).size).toBe(keys.length)
  })
})

describe('buildZoneColors', () => {
  it('returns a Float32Array with 9 values per face (3 vertices × 3 RGB)', () => {
    const zoneMap: ZoneType[] = ['fairway', 'rough']
    const colors = buildZoneColors(zoneMap)
    expect(colors).toBeInstanceOf(Float32Array)
    expect(colors.length).toBe(2 * 9)
  })

  it('assigns the correct color to each face', () => {
    const zoneMap: ZoneType[] = ['green']
    const colors = buildZoneColors(zoneMap)
    const [r, g, b] = ZONE_COLORS.green
    expect(colors[0]).toBeCloseTo(r)
    expect(colors[1]).toBeCloseTo(g)
    expect(colors[2]).toBeCloseTo(b)
    expect(colors[3]).toBeCloseTo(r)
    expect(colors[4]).toBeCloseTo(g)
    expect(colors[5]).toBeCloseTo(b)
    expect(colors[6]).toBeCloseTo(r)
    expect(colors[7]).toBeCloseTo(g)
    expect(colors[8]).toBeCloseTo(b)
  })

  it('handles an empty zone map', () => {
    const colors = buildZoneColors([])
    expect(colors.length).toBe(0)
  })

  it('maps all zone types to their correct colors', () => {
    const allZones: ZoneType[] = ['fairway', 'rough', 'sand', 'water', 'green']
    const colors = buildZoneColors(allZones)
    for (let i = 0; i < allZones.length; i++) {
      const [r, g, b] = ZONE_COLORS[allZones[i]]
      const offset = i * 9
      for (let v = 0; v < 3; v++) {
        expect(colors[offset + v * 3]).toBeCloseTo(r)
        expect(colors[offset + v * 3 + 1]).toBeCloseTo(g)
        expect(colors[offset + v * 3 + 2]).toBeCloseTo(b)
      }
    }
  })
})
