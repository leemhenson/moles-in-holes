import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { encodeSeed, randomSeedParams, type SeedParams } from './seed.ts'
import { readSeedFromUrl, writeSeedToUrl } from './url-seed.ts'

function initSeed(): SeedParams {
  const fromUrl = readSeedFromUrl()
  if (fromUrl) return fromUrl
  const params = randomSeedParams()
  writeSeedToUrl(params)
  return params
}

function Scene() {
  return (
    <Physics>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} intensity={1} />
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#4ade80" flatShading />
      </mesh>
    </Physics>
  )
}

function App() {
  const [seedParams, setSeedParams] = useState(initSeed)

  function handleNewHole() {
    const params = randomSeedParams()
    writeSeedToUrl(params)
    setSeedParams(params)
  }

  return (
    <div data-testid="game-canvas" className="relative w-full h-full">
      <Canvas camera={{ position: [0, 5, 10], fov: 60 }}>
        <Scene />
      </Canvas>
      <div
        data-testid="ui-overlay"
        className="absolute top-0 left-0 pointer-events-none p-4"
      >
        <h1 className="text-white text-2xl font-bold drop-shadow-lg">
          Moles in Holes
        </h1>
        <p data-testid="seed-display" className="text-white text-sm font-mono mt-2 drop-shadow-lg">
          Seed: {encodeSeed(seedParams)} (Par {seedParams.par})
        </p>
        <button
          data-testid="new-hole-button"
          className="pointer-events-auto mt-2 px-3 py-1 bg-white/80 text-black text-sm font-semibold rounded hover:bg-white transition-colors"
          onClick={handleNewHole}
        >
          New Hole
        </button>
      </div>
    </div>
  )
}

export default App
