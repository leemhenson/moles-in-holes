import { encodeSeed, decodeSeed, type SeedParams } from './seed.ts'

export function readSeedFromUrl(): SeedParams | null {
  const value = new URLSearchParams(window.location.search).get('seed')
  if (!value) return null
  return decodeSeed(value)
}

export function writeSeedToUrl(params: SeedParams): void {
  const url = new URL(window.location.href)
  url.searchParams.set('seed', encodeSeed(params))
  window.history.replaceState({}, '', url.toString())
}
