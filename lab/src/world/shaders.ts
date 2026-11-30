/**
 * GLSL for the world. Everything is lit from the shared palette uniforms
 * (no three.js lights), so the whole scene changes time of day together.
 * terrainH / pathX mirror the JS versions in state.ts.
 */

export const common = /* glsl */ `
uniform float uTime;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform vec3 uAmbient;
uniform vec3 uHorizon;
uniform float uNight;

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<5;i++){ v += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; } return v; }

float pathX(float z){ return sin(z*0.035)*6.0 + sin(z*0.011+1.3)*10.0; }
float terrainH(vec2 p){
  float d = abs(p.x - pathX(p.y));
  float h = sin(p.x*0.06)*cos(p.y*0.045)*1.4 + sin(p.x*0.14+p.y*0.09)*0.5 + sin(p.y*0.021)*1.2;
  h *= smoothstep(1.5, 14.0, d)*0.85 + 0.15;
  return h;
}

// Distance fog that picks up the sun when looking toward it (aerial perspective),
// plus low-lying ground mist.
vec3 applyFog(vec3 col, vec3 worldPos, vec3 camPos){
  vec3 d = worldPos - camPos;
  float dist = length(d);
  vec3 v = d / max(dist, 1e-4);
  float f = 1.0 - exp(-pow(dist * uFogDensity, 1.5));
  float mist = exp(-max(worldPos.y + 0.6, 0.0) * 0.55) * (1.0 - exp(-dist * 0.035)) * 0.55;
  f = clamp(f + mist * (1.0 - f), 0.0, 1.0);
  float s = pow(max(dot(v, uSunDir), 0.0), 6.0);
  vec3 fc = mix(uFogColor, uHorizon, 0.35) + uSunColor * s * 0.55 * (1.0 - uNight * 0.6);
  return mix(col, fc, f);
}
`;

/* ───────────────────────── Sky ───────────────────────── */

export const skyVert = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

export const skyFrag = /* glsl */ `
${common}
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uCloud;
uniform float uSunSize;
varying vec3 vDir;

void main(){
  vec3 d = normalize(vDir);
  float e = d.y;
  float up = clamp(e, 0.0, 1.0);
  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.18, up));
  col = mix(col, uZenith, smoothstep(0.12, 0.65, up));
  col = mix(col, mix(uHorizon, uFogColor, 0.5), smoothstep(0.02, -0.08, e));

  float sd = max(dot(d, uSunDir), 0.0);
  // glow around the sun / moon
  float glow = pow(sd, 8.0) * 0.22 + pow(sd, 70.0) * 0.32 + pow(sd, 900.0) * 0.9;
  col += uSunColor * glow * mix(1.0, 0.45, uNight);
  // disk
  float diskR = cos(0.0105 * uSunSize);
  float disk = smoothstep(diskR, diskR + 0.000012, sd);
  vec3 diskCol = mix(vec3(1.0, 0.96, 0.85) * 3.0, vec3(0.92, 0.96, 1.0) * 2.2, uNight);
  // moon mottling
  diskCol *= 1.0 - uNight * 0.18 * fbm(d.xy * 900.0);

  // painterly cirrus streaks, stretched horizontally
  vec2 cp = d.xz / max(e + 0.12, 0.05);
  float c = fbm(vec2(cp.x * 0.35 + uTime * 0.004, cp.y * 1.6));
  c = smoothstep(0.52, 0.85, c) * smoothstep(0.0, 0.08, e) * smoothstep(0.75, 0.2, e);
  vec3 cloudCol = mix(uCloud, uSunColor, pow(sd, 3.0) * 0.6);
  col = mix(col, cloudCol, c * mix(0.75, 0.35, uNight));
  col += disk * diskCol * (1.0 - c * 0.7);

  // stars
  vec2 sp = d.xz / max(e, 0.05) * 140.0;
  float st = step(0.9975, hash12(floor(sp))) * smoothstep(0.05, 0.4, e);
  st *= 0.6 + 0.4 * sin(uTime * 2.0 + hash12(floor(sp) + 3.0) * 30.0);
  col += vec3(0.85, 0.9, 1.0) * st * uNight * 0.9;

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Grass + pampas plumes ───────────────────────── */

export const grassVert = /* glsl */ `
${common}
attribute vec4 aOffset;      // x, z (patch space), rand, rand2
uniform vec3 uCam;
uniform vec2 uPatch;         // width, depth
uniform vec3 uMouse;
uniform float uGust;
uniform float uWind;
uniform float uPlumeMode;    // 0 grass blades, 1 pampas plumes
varying float vT;
varying float vRand;
varying float vRand2;
varying vec3 vWorld;
varying vec2 vUv;
varying float vFade;
varying float vWindV;
varying float vPatch;

void main(){
  float t = position.y;
  vT = t; vRand = aOffset.z; vRand2 = aOffset.w; vUv = uv;

  vec2 minC = vec2(uCam.x - uPatch.x * 0.5, uCam.z - uPatch.y + 6.0);
  vec2 base = minC + mod(aOffset.xy - minC, uPatch);
  base += (vec2(hash12(aOffset.xy), hash12(aOffset.yx)) - 0.5) * 0.15;
  float h = terrainH(base);

  float pathD = abs(base.x - pathX(base.y));
  float dens = smoothstep(0.7, 2.6, pathD);
  float ahead = uCam.z - base.y;
  float fade = smoothstep(uPatch.y - 6.0, uPatch.y - 18.0, ahead) * smoothstep(-6.0, -2.0, ahead);
  // patchy clumps: some areas taller and denser
  float clump = fbm(base * 0.09);
  vFade = fade;

  float H;
  if (uPlumeMode > 0.5) {
    float near = smoothstep(3.5, 7.0, length(base - uCam.xz));
    H = (1.25 + vRand * 0.75) * smoothstep(0.35, 0.6, clump) * dens * fade * near;
  } else {
    H = (0.45 + vRand * 0.55 + clump * 0.5) * mix(0.35, 1.0, dens) * fade;
  }

  float width = uPlumeMode > 0.5 ? 0.11 : 0.055 + vRand2 * 0.03;
  float profile;
  if (uPlumeMode > 0.5) {
    // thin stem, feathery head from t=0.55
    profile = mix(0.12, 1.0, smoothstep(0.5, 0.72, t)) * (1.0 - smoothstep(0.8, 1.0, t) * 0.92);
  } else {
    profile = 1.0 - t * 0.9;
  }
  vec3 p = vec3(position.x * width * profile, t * H, 0.0);

  float ang = vRand2 * 6.2831 + vRand * 3.0;
  float ca = cos(ang), sa = sin(ang);
  p.xz = mat2(ca, -sa, sa, ca) * p.xz;

  // static lean + wind
  vec2 windDir = normalize(vec2(1.0, 0.35));
  float w = sin(uTime * 1.5 + base.x * 0.22 + base.y * 0.17) * 0.5
          + sin(uTime * 2.6 + base.x * 0.61 - base.y * 0.33) * 0.22
          + (vnoise(base * 0.15 + vec2(uTime * 0.6, 0.0)) - 0.5) * 0.8;
  w = (w * 0.55 + 0.5) * uWind + uGust * 1.4;
  // travelling gusts: bands of wind that roll across the field
  float wave = smoothstep(0.55, 1.0, sin(base.x * 0.12 + base.y * 0.05 - uTime * 1.1) * 0.5 + 0.5);
  w += wave * 0.45 * uWind;
  vWindV = wave;
  vPatch = fbm(base * 0.035 + 3.0);
  float bend = t * t;
  vec2 lean = vec2(cos(vRand * 9.0), sin(vRand * 9.0)) * 0.18;
  vec2 disp = (windDir * w * (uPlumeMode > 0.5 ? 0.75 : 0.5) + lean) * bend * H;

  // the cursor parts the grass
  vec2 toM = base - uMouse.xz;
  float md = length(toM);
  disp += (toM / max(md, 1e-3)) * smoothstep(2.4, 0.0, md) * bend * H * 1.1;

  p.xz += disp;
  p.y -= dot(disp, disp) * 0.45 / max(H, 0.2) * t;

  vec3 world = vec3(base.x, h, base.y) + p;
  vWorld = world;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

export const grassFrag = /* glsl */ `
${common}
uniform vec3 uGrassBase;
uniform vec3 uGrassTip;
uniform vec3 uGrassTip2;
uniform vec3 uPlume;
uniform float uTranslucency;
uniform float uPlumeMode;
varying float vT;
varying float vRand;
varying float vRand2;
varying vec3 vWorld;
varying vec2 vUv;
varying float vFade;
varying float vWindV;
varying float vPatch;

void main(){
  vec3 V = normalize(vWorld - cameraPosition);
  float back = pow(max(dot(V, uSunDir), 0.0), 2.5);
  float alpha = 1.0;
  vec3 col;

  if (uPlumeMode > 0.5) {
    float head = smoothstep(0.5, 0.62, vT);
    // feathery head: fine fibres along the plume, ragged edge
    float edge = abs(vUv.x - 0.5) * 2.0;
    // soft fibres: fine streaks along the plume with a frayed outline
    float fib = vnoise(vec2(vUv.x * 26.0 + vRand * 9.0, vT * 6.0)) ;
    float fray = vnoise(vec2(vT * 60.0, vRand * 30.0));
    float a = head * smoothstep(1.0, 0.55, edge + fray * 0.35) * smoothstep(0.15, 0.55, fib + 0.35);
    alpha = mix(1.0, a, head);
    vec3 stem = mix(uGrassBase, uGrassTip2, vT);
    col = mix(stem, uPlume * (0.75 + 0.35 * vRand), head);
    col *= uAmbient * 0.9 + 0.55;
    col += uSunColor * back * head * (1.4 * uTranslucency + 0.2);
  } else {
    vec3 tip = mix(uGrassTip, uGrassTip2, smoothstep(0.35, 0.65, vPatch + (vRand2 - 0.5) * 0.35));
    tip *= 0.8 + 0.4 * vRand;
    tip *= 1.0 + vWindV * 0.28; // wind presses the blades over and shows their lighter side
    col = mix(uGrassBase, tip, pow(vT, 1.15));
    col *= mix(0.35, 1.0, smoothstep(0.0, 0.6, vT)); // contact shadow at the roots
    col *= uAmbient * 0.8 + 0.6;
    col += uSunColor * back * vT * vT * 1.1 * uTranslucency;
  }

  if (alpha < 0.5) discard;
  col = applyFog(col, vWorld, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Ground ───────────────────────── */

export const groundVert = /* glsl */ `
${common}
uniform vec3 uCam;
varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  wp.y = terrainH(wp.xz) - 0.02;
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const groundFrag = /* glsl */ `
${common}
uniform vec3 uGround;
uniform vec3 uGrassTip;
uniform vec3 uGrassBase;
varying vec3 vWorld;
void main(){
  float pathD = abs(vWorld.x - pathX(vWorld.z));
  float n = fbm(vWorld.xz * 0.35);
  float dist = length(vWorld - cameraPosition);
  // far away the grass reads as a field colour, close up we see soil between blades
  vec3 field = mix(uGround, mix(uGrassBase, uGrassTip, 0.45), smoothstep(10.0, 40.0, dist));
  field *= 0.75 + 0.5 * n;
  vec3 dirt = mix(uGround * 1.8, uAmbient, 0.35) * (0.8 + 0.4 * n);
  float trail = smoothstep(1.6, 0.6, pathD + (n - 0.5) * 0.8);
  vec3 col = mix(field, dirt, trail);
  col *= uAmbient * 0.7 + 0.6;
  col = applyFog(col, vWorld, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Distant ridges ───────────────────────── */

export const hillVert = /* glsl */ `
attribute float aTop;
varying float vY;
varying float vTop;
varying vec3 vWorld;
void main(){
  vY = position.y; vTop = aTop;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const hillFrag = /* glsl */ `
${common}
uniform vec3 uHillNear;
uniform vec3 uHillFar;
uniform float uDepth;   // 0 near … 1 far
varying float vY;
varying float vTop;
varying vec3 vWorld;
void main(){
  vec3 V = normalize(vWorld - cameraPosition);
  vec3 base = mix(uHillNear, uHillFar, uDepth);
  vec3 haze = mix(uFogColor, uHorizon, 0.5);
  float s = pow(max(dot(V, uSunDir), 0.0), 5.0);
  haze += uSunColor * s * 0.5 * (1.0 - uNight * 0.5);
  // valley mist pools at the base of each ridge
  float k = clamp(vY / max(vTop, 0.01), 0.0, 1.0);
  float mist = smoothstep(0.55, 0.0, k);
  vec3 col = mix(base, haze, clamp(uDepth * 0.42 + mist * 0.5, 0.0, 1.0));
  // backlit rim along the ridge line
  col += uSunColor * smoothstep(0.92, 1.0, k) * s * 0.6 * (1.0 - uNight * 0.4);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Trees ───────────────────────── */

export const treeVert = /* glsl */ `
${common}
attribute vec3 aColor;
attribute float aSway;    // per-vertex sway weight (0 trunk base … 1 canopy edge)
attribute float aSeed;    // per-card random, -1 for bark
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vColor;
varying float vSway;
varying float vSeed;
varying vec2 vUv;
void main(){
  vColor = aColor;
  vSway = aSway;
  vSeed = aSeed;
  vUv = uv;
  mat4 m = modelMatrix * instanceMatrix;
  vec4 wp = m * vec4(position, 1.0);
  float ph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.17;
  float flutter = aSeed > 0.0 ? sin(uTime * 3.0 + aSeed * 40.0) * 0.03 : 0.0;
  wp.x += (sin(uTime * 0.9 + ph) * 0.12 + flutter) * aSway;
  wp.z += cos(uTime * 0.7 + ph) * 0.06 * aSway;
  vWorld = wp.xyz;
  vNormalW = normalize(mat3(m) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const treeFrag = /* glsl */ `
${common}
uniform float uTranslucency;
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vColor;
varying float vSway;
varying float vSeed;
varying vec2 vUv;
void main(){
  bool leaf = vSeed >= 0.0;
  float edgeShade = 1.0;
  if (leaf) {
    // ragged clump of small leaves cut out of each card
    vec2 q = vUv - 0.5;
    float r = length(q) * 2.0;
    float n = fbm(vUv * 4.5 + vSeed * 31.0);
    float scallop = vnoise(vec2(atan(q.y, q.x) * 3.0 + vSeed * 20.0, vSeed * 7.0));
    float m = r + (n - 0.5) * 0.85 + (scallop - 0.5) * 0.35;
    if (m > 0.78) discard;
    edgeShade = mix(1.0, 0.82, smoothstep(0.2, 0.78, m));
  }
  vec3 N = normalize(vNormalW);
  if (!gl_FrontFacing && !leaf) N = -N;
  vec3 V = normalize(vWorld - cameraPosition);
  vec3 L = normalize(uSunDir + vec3(0.0, 0.25, 0.0));
  float wrap = clamp(dot(N, L) * 0.6 + 0.4, 0.0, 1.0);
  float sky = N.y * 0.5 + 0.5;
  vec3 c = vColor;
  float hueVar = leaf ? (vSeed - 0.5) * 0.25 : 0.0;
  c *= 0.85 + hueVar + 0.3 * fbm(vWorld.xz * 0.9 + vWorld.y);
  // self-shadowed interior of the crown: darker underneath
  float under = leaf ? smoothstep(-0.6, 0.6, N.y) * 0.55 + 0.45 : 1.0;
  vec3 col = c * under * edgeShade * (uAmbient * (0.5 + 0.5 * sky) + uSunColor * wrap * 0.6 * (1.0 - uNight * 0.55));
  // light glowing through the leaves when the sun is behind the crown
  float facing = pow(max(dot(V, uSunDir), 0.0), 3.0);
  float thin = leaf ? pow(1.0 - abs(dot(N, V)), 1.5) : pow(1.0 - abs(dot(N, V)), 4.0) * 0.4;
  col += uSunColor * c * facing * thin * 1.6 * uTranslucency;
  col = applyFog(col, vWorld, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Spider lilies ───────────────────────── */

export const lilyVert = /* glsl */ `
${common}
attribute vec3 aPos;     // world x, z, rand
uniform float uWind;
varying vec2 vUv;
varying vec3 vWorld;
varying float vRand;
void main(){
  vUv = uv; vRand = aPos.z;
  float h = terrainH(aPos.xy);
  float size = 0.26 + aPos.z * 0.14;
  vec3 p = position * size;
  float ang = aPos.z * 40.0;
  float ca = cos(ang), sa = sin(ang);
  p.xz = mat2(ca, -sa, sa, ca) * p.xz;
  p.y += 0.85 + aPos.z * 0.35;  // on a stem, above the grass
  p.x += sin(uTime * 1.5 + aPos.x * 0.3) * 0.05 * uWind;
  vec3 world = vec3(aPos.x, h, aPos.y) + p;
  vWorld = world;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

export const lilyFrag = /* glsl */ `
${common}
uniform float uTranslucency;
uniform float uBloomAmt;
varying vec2 vUv;
varying vec3 vWorld;
varying float vRand;
void main(){
  // radial spidery flower: thin curled petals + long stamens
  vec2 q = vUv * 2.0 - 1.0;
  float r = length(q);
  float a = atan(q.y, q.x);
  float petals = abs(cos(a * 3.0 + vRand * 6.0));
  float stamens = abs(cos(a * 6.0 + 0.5));
  float shape = max(smoothstep(0.62, 0.0, r) * smoothstep(0.35, 0.9, petals) * 1.2,
                    step(r, 0.95) * smoothstep(0.93, 0.995, stamens) * step(0.25, r));
  shape = max(shape, smoothstep(0.28, 0.0, r));
  if (shape < 0.5) discard;
  vec3 V = normalize(vWorld - cameraPosition);
  float back = pow(max(dot(V, uSunDir), 0.0), 2.5);
  vec3 col = vec3(0.62, 0.035, 0.06) * (0.75 + 0.5 * vRand);
  col *= uAmbient * 0.9 + 0.7;
  col += vec3(1.0, 0.25, 0.2) * back * 0.8 * uTranslucency;
  col = applyFog(col, vWorld, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Falling leaves / petals ───────────────────────── */

export const leafVert = /* glsl */ `
${common}
attribute vec4 aSeed;
uniform vec3 uCam;
uniform float uGust;
varying float vShade;
varying vec2 vUv;
varying vec3 vWorld;
mat3 rot(vec3 a){
  vec3 s = sin(a), c = cos(a);
  return mat3(c.y*c.z, c.y*s.z, -s.y,
              s.x*s.y*c.z - c.x*s.z, s.x*s.y*s.z + c.x*c.z, s.x*c.y,
              c.x*s.y*c.z + s.x*s.z, c.x*s.y*s.z - s.x*c.z, c.x*c.y);
}
void main(){
  vUv = uv;
  vec3 box = vec3(34.0, 9.0, 40.0);
  float t = uTime * (0.35 + aSeed.w * 0.35);
  vec3 p0 = aSeed.xyz * box;
  p0.y -= t;
  p0.x += t * 0.9 + uGust * 3.0 + sin(t * 1.3 + aSeed.w * 20.0) * 0.8;
  vec3 minC = vec3(uCam.x - box.x * 0.5, uCam.y - 2.5, uCam.z - box.z + 4.0);
  vec3 wp = minC + mod(p0 - minC, box);
  vec3 a = vec3(t * 2.1 + aSeed.x * 9.0, t * 1.7 + aSeed.y * 9.0, t * 1.3);
  vec3 lp = rot(a) * (position * (0.07 + aSeed.w * 0.05));
  vShade = 0.6 + 0.4 * abs((rot(a) * vec3(0.0, 0.0, 1.0)).y);
  vec3 world = wp + lp;
  vWorld = world;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

export const leafFrag = /* glsl */ `
${common}
uniform vec3 uLeaf;
uniform float uLeafAmount;
varying float vShade;
varying vec2 vUv;
varying vec3 vWorld;
void main(){
  vec2 q = vUv * 2.0 - 1.0;
  // fan/teardrop shape — reads as ginkgo leaf, petal or maple at this size
  float d = length(vec2(q.x * 1.25, q.y * 0.9 + 0.15));
  float camD = length(vWorld - cameraPosition);
  if (d > 0.9 || uLeafAmount < 0.01 || camD < 3.0) discard;
  vec3 V = normalize(vWorld - cameraPosition);
  float back = pow(max(dot(V, uSunDir), 0.0), 2.0);
  vec3 col = uLeaf * vShade * (uAmbient * 0.6 + 0.7) + uSunColor * back * 0.6;
  col = applyFog(col, vWorld, cameraPosition);
  gl_FragColor = vec4(col, uLeafAmount);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Fireflies ───────────────────────── */

export const fireflyVert = /* glsl */ `
${common}
attribute vec4 aSeed;
uniform vec3 uCam;
uniform float uPixelRatio;
varying float vBlink;
void main(){
  vec3 box = vec3(30.0, 2.6, 34.0);
  vec3 p0 = aSeed.xyz * box;
  float t = uTime * 0.25;
  p0 += vec3(sin(t * 1.3 + aSeed.w * 30.0), sin(t * 2.1 + aSeed.x * 20.0) * 0.25, cos(t * 1.1 + aSeed.y * 25.0)) * 1.4;
  vec3 minC = vec3(uCam.x - box.x * 0.5, 0.0, uCam.z - box.z + 3.0);
  vec3 wp = minC + mod(p0 - minC, box);
  wp.y += terrainH(wp.xz) + 0.25;
  vBlink = smoothstep(0.35, 1.0, sin(uTime * (1.2 + aSeed.w) + aSeed.x * 40.0) * 0.5 + 0.5);
  vec4 mv = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp((14.0 + aSeed.w * 10.0) * uPixelRatio / -mv.z * 8.0, 2.0, 48.0);
}
`;

export const fireflyFrag = /* glsl */ `
uniform float uFirefly;
varying float vBlink;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 2.2) * vBlink * uFirefly;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vec3(1.0, 0.8, 0.4) * 3.2 * a, a);
}
`;
