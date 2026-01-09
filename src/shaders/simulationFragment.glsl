uniform sampler2D uPositions;
uniform float uTime;
varying vec2 vUv;

// Simple pseudo-random function
float rand(vec2 co) {
    return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
    // Read the current position from the texture
    vec3 pos = texture2D(uPositions, vUv).rgb;

    // Movement logic
    // For this starter, let's create a "Curl Noise" style field or just a simple sine wave motion
    // to prove it's working.

    vec3 vel = vec3(0.0);
    vel.x = sin(pos.y * 2.0 + uTime) * 0.02;
    vel.y = cos(pos.x * 2.0 + uTime) * 0.02;
    vel.z = sin(pos.x * pos.y + uTime) * 0.02;

    vec3 targetPos = pos + vel;

    // Basic containment / reset to prevent them flying off to infinity
    if (length(targetPos) > 5.0) {
        // Reset to center or random position close to center
        targetPos = vec3(
            (rand(vUv + uTime) - 0.5) * 2.0,
            (rand(vUv + uTime + 1.0) - 0.5) * 2.0,
            (rand(vUv + uTime + 2.0) - 0.5) * 2.0);
    }

    gl_FragColor = vec4(targetPos, 1.0);
}
