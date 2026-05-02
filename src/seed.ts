export interface SeedParams {
  par: 3 | 4 | 5
  seed: number
}

const PAR_OFFSET = 3

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') +
    '='.repeat((4 - (str.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function encodeSeed(params: SeedParams): string {
  const buf = new ArrayBuffer(5)
  const view = new DataView(buf)
  view.setUint8(0, params.par - PAR_OFFSET)
  view.setUint32(1, params.seed >>> 0)
  return toBase64Url(new Uint8Array(buf))
}

export function decodeSeed(encoded: string): SeedParams {
  const bytes = fromBase64Url(encoded)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const par = (view.getUint8(0) + PAR_OFFSET) as 3 | 4 | 5
  const seed = view.getUint32(1) >>> 0
  return { par, seed }
}

const PAR_VALUES = [3, 4, 5] as const

export function randomSeedParams(): SeedParams {
  const par = PAR_VALUES[Math.floor(Math.random() * PAR_VALUES.length)]
  const seed = (Math.random() * 0x100000000) >>> 0
  return { par, seed }
}
