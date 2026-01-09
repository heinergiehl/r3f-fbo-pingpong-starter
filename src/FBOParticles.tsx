import { useFBO } from "@react-three/drei";
import { useFrame, createPortal, extend, type ThreeElement } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import simulationVertexShader from "./shaders/simulationVertex.glsl";
import simulationFragmentShader from "./shaders/simulationFragment.glsl";
import renderVertexShader from "./shaders/renderVertex.glsl";
import renderFragmentShader from "./shaders/renderFragment.glsl";

// Create a custom SimulationMaterial
class SimulationMaterial extends THREE.ShaderMaterial {
  constructor() {
    super({
      vertexShader: simulationVertexShader,
      fragmentShader: simulationFragmentShader,
      uniforms: {
        uPositions: { value: null },
        uTime: { value: 0 },
      },
    });
  }
}

extend({ SimulationMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    simulationMaterial: ThreeElement<typeof SimulationMaterial>;
  }
}

interface FBOParticlesProps {
    size?: number; // Texture size (size * size particles)
}

const FBOParticles: React.FC<FBOParticlesProps> = ({ size = 128 }) => {
  const points = useRef<THREE.Points>(null!);
  const simMaterial = useRef<SimulationMaterial>(null!);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1 / Math.pow(2, 53), 1);

  // Generate initial data texture
  const data = useMemo(() => {
    const length = size * size * 4;
    const data = new Float32Array(length);
    for (let i = 0; i < length; i += 4) {
      // Random positions in a [-1, 1] box
      data[i] = (Math.random() - 0.5) * 5.0;
      data[i + 1] = (Math.random() - 0.5) * 5.0;
      data[i + 2] = (Math.random() - 0.5) * 5.0;
      data[i + 3] = 1.0;
    }
    return data;
  }, [size]);

  // Create two FBOs for ping-pong
  // We need FloatType for precision in positions
  const renderTarget1 = useFBO(size, size, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
    type: THREE.FloatType,
    stencilBuffer: false,
  });

  const renderTarget2 = useFBO(size, size, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
    type: THREE.FloatType,
    stencilBuffer: false,
  });

  // Seed the simulation with initial data
  // We can do this by rendering a DataTexture to the FBO once, or just simple uniform init.
  // For simplicity simpler, let's create a DataTexture and pass it as the initial 'uPositions'
  // But wait, the loop needs a previous frame.
  // A cleaner way is to render the DataTexture into target1 once.
  // Or just set the initial texture of the shader to a DataTexture.

  const initialTexture = useMemo(() => {
      const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.FloatType);
      tex.needsUpdate = true;
      return tex;
  }, [data, size]);

  // Generate reference particles (attributes for the points mesh)
  const particles = useMemo(() => {
    const length = size * size;
    const particles = new Float32Array(length * 3);
    for (let i = 0; i < length; i++) {
      const i3 = i * 3;
      // We store UV coordinates in the "position" attribute 
      // so the vertex shader can look up the texture.
      // x -> u, y -> v
      particles[i3 + 0] = (i % size) / size;
      particles[i3 + 1] = i / size / size;
      particles[i3 + 2] = 0;
    }
    return particles;
  }, [size]);

  const renderMaterial = useRef<THREE.ShaderMaterial>(null!);

  // Since useFrame is a loop, I need a mutable ref to hold the current read/write targets
  const targets = useRef({ read: renderTarget1, write: renderTarget2 });
  
  // Just to be safe with the hooks order, let's fix the ref init
  // (The refs above in the body of function are re-created potentially, but useFBO returns stable objects mostly.
  // But actually `useFBO` create a new object if args change. 
  // Let's assume size is static for now.)

  useFrame((state) => {
    const { gl, clock } = state;

    // Set uniforms
    if (simMaterial.current) {
       // Read from the "read" buffer
       // On first frame, read from initialTexture? 
       // Or initialize FBOs with it.
       // Let's use a flag or just assume 'read' has garbage first frame effectively if not cleared.
       // Better: initialize uniform with initialTexture, then switch to FBO.
       
       if (simMaterial.current.uniforms.uPositions.value === null) {
          simMaterial.current.uniforms.uPositions.value = initialTexture;
       } else {
          simMaterial.current.uniforms.uPositions.value = targets.current.read.texture;
       }
       
       simMaterial.current.uniforms.uTime.value = clock.elapsedTime;
    }

    // Render Simulation
    gl.setRenderTarget(targets.current.write);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);

    // Update Particles Material to use the new "write" result (which holds the latest positions)
    if (renderMaterial.current) {
        renderMaterial.current.uniforms.uPositions.value = targets.current.write.texture;
    }

    // Ping-pong
    const temp = targets.current.read;
    targets.current.read = targets.current.write;
    targets.current.write = temp;
  });

  return (
    <>
      {/* Simulation Pass (invisible, rendered to FBO via Portal) */}
      {createPortal(
        <mesh>
          <planeGeometry args={[2, 2]} />
          <simulationMaterial ref={simMaterial} />
        </mesh>,
        scene
      )}

      {/* Visual Render Pass */}
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particles.length / 3}
            args={[particles, 3]}
          />
        </bufferGeometry>
        <shaderMaterial
          ref={renderMaterial}
          vertexShader={renderVertexShader}
          fragmentShader={renderFragmentShader}
          uniforms={{
            uPositions: { value: null },
            uPointSize: { value: 2.0 }
          }}
          transparent={true}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
};

export default FBOParticles;
