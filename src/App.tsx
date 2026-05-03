import { useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import { encodeSeed, randomSeedParams, type SeedParams } from './seed.ts'
import { readSeedFromUrl, writeSeedToUrl } from './url-seed.ts'
import { generateHole, type HoleData } from './terrain.ts'
import { Terrain } from './Terrain.tsx'
import { Flag } from './Flag.tsx'
import { Ball } from './Ball.tsx'
import { CameraController } from './CameraController.tsx'
import { Obstacles } from './Obstacles.tsx'
import { Mole } from './Mole.tsx'

function initSeed(): SeedParams {
  const fromUrl = readSeedFromUrl()
  if (fromUrl) return fromUrl
  const params = randomSeedParams()
  writeSeedToUrl(params)
  return params
}

function generateFromSeed(params: SeedParams): HoleData {
  return generateHole(params.seed, params.par)
}

function Scene({ holeData }: { holeData: HoleData }) {
  const ballRef = useRef<RapierRigidBody>(null)

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[50, 80, 50]} intensity={1.2} />
      <Physics colliders={false}>
        <Terrain holeData={holeData} />
        <Ball tee={holeData.tee} bodyRef={ballRef} />
        <Obstacles obstacles={holeData.obstacles} />
      </Physics>
      <Flag position={holeData.pin} />
      <Mole ballRef={ballRef} pinPosition={holeData.pin} />
      <CameraController ballRef={ballRef} pinPosition={holeData.pin} />
    </>
  )
}

function App() {
  const [seedParams, setSeedParams] = useState(initSeed)
  const [holeData, setHoleData] = useState(() => generateFromSeed(seedParams))

  function handleNewHole() {
    const params = randomSeedParams()
    writeSeedToUrl(params)
    setSeedParams(params)
    setHoleData(generateFromSeed(params))
  }

  const camX = holeData.tee.x
  const camY = 60
  const camZ = holeData.tee.z - 40

  return (
    <div data-testid="game-canvas" className="relative w-full h-full">
      <Canvas camera={{ position: [camX, camY, camZ], fov: 50 }}>
        <Scene holeData={holeData} />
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
