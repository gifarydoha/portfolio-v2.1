import { BlendFunction, Effect, EffectAttribute } from 'postprocessing';
import * as THREE from 'three';

/**
 * Painterly filter (4-sector Kuwahara): for each pixel, look at four
 * overlapping square regions around it and keep the mean colour of the region
 * with the lowest variance. Flat areas become brush-like patches while edges
 * stay crisp, which hides the "clean CG" look of procedural geometry.
 * Written from the algorithm description (Kuwahara 1976), not copied code.
 */
const fragment = /* glsl */ `
uniform float uStrength;

void sector(const in vec2 uv, const in vec2 dir, inout vec3 bestMean, inout float bestVar) {
  vec3 sum = vec3(0.0);
  vec3 sq = vec3(0.0);
  const int R = RADIUS;
  for (int x = 0; x <= R; x++) {
    for (int y = 0; y <= R; y++) {
      vec2 o = vec2(float(x), float(y)) * dir * texelSize;
      vec3 c = texture2D(inputBuffer, uv + o).rgb;
      sum += c;
      sq += c * c;
    }
  }
  float n = float((R + 1) * (R + 1));
  vec3 mean = sum / n;
  vec3 v = abs(sq / n - mean * mean);
  float var = v.r + v.g + v.b;
  if (var < bestVar) { bestVar = var; bestMean = mean; }
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 bestMean = inputColor.rgb;
  float bestVar = 1e9;
  sector(uv, vec2(-1.0, -1.0), bestMean, bestVar);
  sector(uv, vec2( 1.0, -1.0), bestMean, bestVar);
  sector(uv, vec2(-1.0,  1.0), bestMean, bestVar);
  sector(uv, vec2( 1.0,  1.0), bestMean, bestVar);
  outputColor = vec4(mix(inputColor.rgb, bestMean, uStrength), inputColor.a);
}
`;

export class PainterlyEffect extends Effect {
  constructor({ radius = 3, strength = 1 } = {}) {
    super('PainterlyEffect', fragment, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.CONVOLUTION,
      defines: new Map([['RADIUS', String(radius)]]),
      uniforms: new Map<string, THREE.Uniform>([['uStrength', new THREE.Uniform(strength)]]),
    });
  }
}
