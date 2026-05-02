import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'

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
      </div>
    </div>
  )
}

export default App
