uniform sampler2D uPositions;
uniform float uPointSize;

void main() {
    // Read position data from the texture using the UV coordinates
    // We expect 'position' attribute to actually hold the UVs (references)
    vec3 pos = texture2D(uPositions, position.xy).rgb;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Size attenuation
    gl_PointSize = uPointSize * (1.0 / -mvPosition.z);
}
