export const rippleSimVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

export const rippleSimFrag = /* glsl */ `
uniform sampler2D tPrevious;
uniform vec2 resolution;
uniform float damping;
varying vec2 vUv;

void main() {
  vec2 texel = 1.0 / resolution;

  float l = texture2D(tPrevious, vUv + vec2(-texel.x, 0.0)).r;
  float r = texture2D(tPrevious, vUv + vec2( texel.x, 0.0)).r;
  float t = texture2D(tPrevious, vUv + vec2(0.0,  texel.y)).r;
  float b = texture2D(tPrevious, vUv + vec2(0.0, -texel.y)).r;

  vec2 self = texture2D(tPrevious, vUv).rg;

  float newHeight = (l + r + t + b) * 0.5 - self.g;
  newHeight *= damping;

  gl_FragColor = vec4(newHeight, self.r, 0.0, 1.0);
}
`;
