import { describe, it, expect, beforeEach } from 'vitest'
import { readSeedFromUrl, writeSeedToUrl } from './url-seed.ts'
import { encodeSeed, type SeedParams } from './seed.ts'

describe('URL seed integration', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
  })

  describe('readSeedFromUrl', () => {
    it('returns null when no seed param exists', () => {
      expect(readSeedFromUrl()).toBeNull()
    })

    it('returns decoded params when seed param exists', () => {
      const params: SeedParams = { par: 4, seed: 12345 }
      const encoded = encodeSeed(params)
      window.history.replaceState({}, '', `/?seed=${encoded}`)
      expect(readSeedFromUrl()).toEqual(params)
    })

    it('returns null for an empty seed param', () => {
      window.history.replaceState({}, '', '/?seed=')
      expect(readSeedFromUrl()).toBeNull()
    })
  })

  describe('writeSeedToUrl', () => {
    it('sets the seed query param', () => {
      const params: SeedParams = { par: 3, seed: 42 }
      writeSeedToUrl(params)
      const url = new URL(window.location.href)
      expect(url.searchParams.get('seed')).toBe(encodeSeed(params))
    })

    it('preserves existing non-seed query params', () => {
      window.history.replaceState({}, '', '/?other=keep')
      writeSeedToUrl({ par: 5, seed: 100 })
      const url = new URL(window.location.href)
      expect(url.searchParams.get('other')).toBe('keep')
      expect(url.searchParams.get('seed')).toBe(encodeSeed({ par: 5, seed: 100 }))
    })

    it('round-trips through readSeedFromUrl', () => {
      const params: SeedParams = { par: 5, seed: 999999 }
      writeSeedToUrl(params)
      expect(readSeedFromUrl()).toEqual(params)
    })
  })
})
