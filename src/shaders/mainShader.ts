export const mainVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

export const mainFrag = /* glsl */ `
uniform sampler2D tVideo;
uniform sampler2D tRipple;
uniform vec2 resolution;
uniform float refractionStrength;
varying vec2 vUv;

void main() {
  vec2 texel = 1.0 / resolution;

  float hL = texture2D(tRipple, vUv + vec2(-texel.x, 0.0)).r;
  float hR = texture2D(tRipple, vUv + vec2( texel.x, 0.0)).r;
  float hT = texture2D(tRipple, vUv + vec2(0.0,  texel.y)).r;
  float hB = texture2D(tRipple, vUv + vec2(0.0, -texel.y)).r;

  vec2 offset = vec2(hR - hL, hT - hB) * refractionStrength;

  vec2 videoUV = vec2(1.0 - vUv.x, vUv.y);
  vec2 refractedUV = videoUV + offset;
  refractedUV = clamp(refractedUV, 0.0, 1.0);

  vec4 color = texture2D(tVideo, refractedUV);

  vec2 normal = normalize(vec2(hR - hL, hT - hB) + 0.001);
  float specular = pow(length(offset) * 20.0, 2.0);
  specular = min(specular, 1.0);
  color.rgb += specular * 0.15;

  float rimDist = min(
    min(vUv.x, 1.0 - vUv.x),
    min(vUv.y, 1.0 - vUv.y)
  );
  float vignette = smoothstep(0.0, 0.15, rimDist);
  color.rgb *= mix(0.5, 1.0, vignette);

  gl_FragColor = color;
}
`;
