void main() {
    // Simple circle
    vec2 circCoord = 2.0 * gl_PointCoord - 1.0;
    if (dot(circCoord, circCoord) > 1.0) {
        discard;
    }
    gl_FragColor = vec4(1.0, 0.6, 0.2, 1.0); // Orange color
}
