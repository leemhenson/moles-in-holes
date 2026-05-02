import { describe, it, expect } from 'vitest'
import { encodeSeed, decodeSeed, type SeedParams } from './seed.ts'

describe('seed system', () => {
  describe('round-trip stability', () => {
    it.each([3, 4, 5] as const)('round-trips par %d with seed 0', (par) => {
      const params: SeedParams = { par, seed: 0 }
      expect(decodeSeed(encodeSeed(params))).toEqual(params)
    })

    it.each([3, 4, 5] as const)('round-trips par %d with max uint32 seed', (par) => {
      const params: SeedParams = { par, seed: 0xffffffff }
      expect(decodeSeed(encodeSeed(params))).toEqual(params)
    })

    it('round-trips a wide range of seed integers for all par values', () => {
      const seeds = [
        0, 1, 42, 255, 256, 65535, 65536, 16777215, 16777216, 2147483647,
        4294967295,
      ]
      for (const par of [3, 4, 5] as const) {
        for (const seed of seeds) {
          const params: SeedParams = { par, seed }
          expect(decodeSeed(encodeSeed(params))).toEqual(params)
        }
      }
    })
  })

  describe('known-value regression', () => {
    it('decodes a snapshot-locked encoding for par=4, seed=12345', () => {
      const params: SeedParams = { par: 4, seed: 12345 }
      const encoded = encodeSeed(params)
      expect(encoded).toMatchInlineSnapshot(`"AQAAMDk"`)
      expect(decodeSeed(encoded)).toEqual(params)
    })

    it('produces deterministic output', () => {
      const params: SeedParams = { par: 3, seed: 42 }
      expect(encodeSeed(params)).toBe(encodeSeed(params))
    })
  })

  describe('output format', () => {
    it('produces a URL-safe string (base64url alphabet only)', () => {
      const encoded = encodeSeed({ par: 5, seed: 999999 })
      expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/)
    })

    it('is short (≤ 10 characters)', () => {
      const encoded = encodeSeed({ par: 4, seed: 4294967295 })
      expect(encoded.length).toBeLessThanOrEqual(10)
    })
  })
})
