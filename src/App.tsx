import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stats } from '@react-three/drei'
import FBOParticles from './FBOParticles'
import './App.css'

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
        <OrbitControls />
        <ambientLight intensity={0.5} />
        
        {/* FBO Moving Particles */}
        <FBOParticles size={128} />
        
        <Stats />
      </Canvas>
    </div>
  )
}

export default App
