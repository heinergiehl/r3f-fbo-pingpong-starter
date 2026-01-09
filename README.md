import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import glsl from 'vite-plugin-glsl'

// https://vite.dev/config/
export default defineConfig({
plugins: [react(), glsl()],
})

This template abstracts the boilerplate of setting up the **FBO Ping-Pong** technique in [React Three Fiber](https://github.com/pmndrs/react-three-fiber). It allows you to run complex physics simulations (particles, flocking behaviors, Game of Life, fluid dynamics) completely on the GPU by swapping state between two textures.

## 🚀 Features

- **🧱 Universal Architecture**: Designed to be the foundation for _any_ simulation type (not just particles).
- **⚡ Vite + React + TypeScript**: Modern, fast, and type-safe development environment.
- **🏓 FBO Ping-Pong Logic**: robust double-buffer swapping mechanism in `FBOParticles.tsx`.
- **🎨 GLSL Setup**: Configured with `vite-plugin-glsl` for importing shader files directly.
- **🔧 Essential Tools**: Pre-configured with `@react-three/drei` (OrbitControls, Stats).

## 📦 Tech Stack

- **[React Three Fiber](https://docs.pmndrs.assets/react-three-fiber)**: Declarative scene graph.
- **[Three.js](https://threejs.org/)**: WebGL renderer.
- **[vite-plugin-glsl](https://github.com/ustrzyk/vite-plugin-glsl)**: Import shader chunks.
- **GLSL**: The logic language for your simulations.

## 🛠️ Installation

```bash
# Clone the repository
git clone https://github.com/your-username/r3f-fbo-pingpong-starter.git

# Enter directory
cd r3f-fbo-pingpong-starter

# Install dependencies
npm install

# Start local server
npm run dev
```

## 🧠 Core Concept: The Ping-Pong Buffer

In shaders, you cannot read and write to the same texture simultaneously. To simulate state (like position or velocity) that evolves over time, we use **Two Frame Buffers (FBOs)**:

1.  **Frame N**: Read from `Texture A`, calculate physics, Write to `Texture B`.
2.  **Frame N+1**: Read from `Texture B`, calculate physics, Write to `Texture A`.

This logic is handled inside the `useFrame` loop in the main component.

## 📝 How to Create Your Own Simulation

This starter comes with a basic "Particle Movement" example. To change it into something else (e.g., Conway's Game of Life):

1.  **Modify Data Structure**:
    In `src/shaders/simulationVertex.glsl` (and your initial data generation), decide what each pixel represents.

    - _Particles_: Pixel = Position (XYZ).
    - _Game of Life_: Pixel = Cell State (Alive/Dead).
    - _Fluids_: Pixel = Velocity/Pressure.

2.  **Edit Simulation Logic**:
    Open `src/shaders/simulationFragment.glsl`. This is your "Compute Shader".

    ```glsl
    // Read previous state
    vec3 data = texture2D(uPositions, vUv).rgb;

    // Apply your math (e.g., cell rules, flocking cohesion)
    // ...

    // Update state
    gl_FragColor = vec4(newData, 1.0);
    ```

3.  **Edit Visualization**:
    Open `src/shaders/renderVertex.glsl` and `renderFragment.glsl`.
    - If rendering particles: Use the texture data to displace vertices.
    - If rendering a grid (Game of Life): Map the texture directly to a plane.

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

## 📄 License

This project is [MIT](LICENSE) licensed.
