export const rippleDropVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

export const rippleDropFrag = /* glsl */ `
uniform sampler2D tPrevious;
uniform vec2 resolution;
uniform vec3 drops[10];
uniform int dropCount;
uniform float dropRadius;
varying vec2 vUv;

void main() {
  vec2 self = texture2D(tPrevious, vUv).rg;
  float height = self.r;

  for (int i = 0; i < 10; i++) {
    if (i >= dropCount) break;
    vec2 dropPos = drops[i].xy;
    float dropStrength = drops[i].z;
    float dist = distance(vUv, dropPos);
    float radius = dropRadius / resolution.x;
    if (dist < radius) {
      float factor = 1.0 - dist / radius;
      factor = factor * factor;
      height += dropStrength * factor;
    }
  }

  gl_FragColor = vec4(height, self.g, 0.0, 1.0);
}
`;
