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
uniform sampler2D uWindField;
uniform vec2 uWindOrigin;
uniform float uWindSize;
uniform sampler2D uTrailMap;
uniform vec2 uTrailOrigin;
uniform float uTrailSize;

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<5;i++){ v += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; } return v; }
vec3 sampleWind(vec2 worldXZ){ vec2 uv=clamp((worldXZ-uWindOrigin)/uWindSize,vec2(.002),vec2(.998)); vec4 w=texture2D(uWindField,uv); vec2 flow=w.rg*2.0-1.0; float strength=length(flow); return vec3(flow/max(strength,.001),clamp(strength+w.b*.55,0.0,1.0)); }
vec3 sampleTrail(vec2 worldXZ){ vec2 uv=clamp((worldXZ-uTrailOrigin)/uTrailSize,vec2(.002),vec2(.998)); vec4 t=texture2D(uTrailMap,uv); return vec3(normalize(t.rg*2.0-1.0),t.b); }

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
  vec3 wind = sampleWind(worldPos.xz);
  vec2 mistDrift = wind.xy * uTime * .018;
  float mistShape = smoothstep(.28, .76, fbm(worldPos.xz * .025 - mistDrift));
  float mist = exp(-max(worldPos.y + 0.6, 0.0) * 0.55) * (1.0 - exp(-dist * 0.035)) * (.28 + mistShape * .38) * (0.72 + wind.z * .22);
  f = clamp(f + mist * (1.0 - f), 0.0, 1.0);
  float s = pow(max(dot(v, uSunDir), 0.0), 6.0);
  vec3 fc = mix(uFogColor, uHorizon, 0.35) + uSunColor * s * 0.55 * (1.0 - uNight * 0.6);
  return mix(col, fc, f);
}
`;

/** A low-resolution world-space wind map shared by every moving plant system. */
export const windFieldVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const windFieldFrag = /* glsl */ `
uniform float uTime;
uniform vec2 uWindOrigin;
uniform float uWindSize;
uniform vec3 uMouse;
uniform float uGust;
varying vec2 vUv;
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(hash12(i),hash12(i+vec2(1,0)),u.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float n=0.0, a=.5; for(int i=0;i<4;i++){ n+=noise(p)*a; p=p*2.02+17.1; a*=.5; } return n; }
void main(){
  vec2 world = uWindOrigin + vUv * uWindSize;
  vec2 q = world * .075 + vec2(uTime*.035, -uTime*.021);
  float e=.035;
  float dx=fbm(q+vec2(e,0.0))-fbm(q-vec2(e,0.0));
  float dy=fbm(q+vec2(0.0,e))-fbm(q-vec2(0.0,e));
  vec2 flow=normalize(vec2(dy,-dx)+vec2(.45,.16));
  float strength=.34 + fbm(q*.55+vec2(4.2,-2.7))*.48;
  float gust=0.0;
  // Four broad gust fronts travel across world space with staggered timing.
  for(int i=0;i<4;i++){
    float fi=float(i);
    float life=fract(uTime*(.105+fi*.009)+fi*.237);
    float alive=smoothstep(.02,.16,life)*(1.0-smoothstep(.76,.99,life));
    vec2 center=vec2(uWindOrigin.x-14.0+life*(uWindSize+28.0), uWindOrigin.y+uWindSize*(.18+fi*.205)+sin(uTime*.32+fi*2.1)*5.0);
    vec2 delta=(world-center)/vec2(8.5,5.5);
    gust=max(gust, exp(-dot(delta,delta)*1.35)*alive);
  }
  float click=exp(-dot((world-uMouse.xz)/5.0,(world-uMouse.xz)/5.0))*uGust;
  vec2 away=normalize(world-uMouse.xz+vec2(.001));
  flow=normalize(flow+away*click*1.8);
  strength=clamp(strength+click*.65,0.0,1.0);
  float turbulence=clamp(abs(dx-dy)*8.0 + noise(q*3.0)*.45,0.0,1.0);
  gl_FragColor=vec4(flow*strength*.5+.5,gust,turbulence);
}
`;

export const trailFieldFrag = /* glsl */ `
uniform sampler2D uPrevTrail;
uniform vec3 uMouse;
uniform float uGust;
uniform float uTrailSize;
uniform vec2 uTrailOrigin;
uniform float uDelta;
varying vec2 vUv;
void main(){
  vec2 world=uTrailOrigin+vUv*uTrailSize;
  vec4 old=texture2D(uPrevTrail,vUv)*exp(-uDelta*.48);
  vec2 delta=world-uMouse.xz;
  float stamp=exp(-dot(delta,delta)*.16)*max(uGust,.11);
  vec2 away=normalize(delta+vec2(.001));
  vec2 oldDir=old.rg*2.0-1.0;
  vec2 dir=normalize(mix(oldDir,away,stamp/max(old.b+stamp,.001)));
  float pressure=clamp(old.b+stamp*.6,0.0,1.0);
  gl_FragColor=vec4(dir*.5+.5,pressure,1.0);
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
  col = mix(col, mix(uHorizon, uFogColor, 0.5), 1.0 - smoothstep(-0.08, 0.02, e));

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
  c = smoothstep(0.52, 0.85, c) * smoothstep(0.0, 0.08, e) * (1.0 - smoothstep(0.2, 0.75, e));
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
varying vec3 vBladeNormal;
varying float vLod;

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
  float fade = (1.0 - smoothstep(uPatch.y - 18.0, uPatch.y - 6.0, ahead)) * smoothstep(-6.0, -2.0, ahead);
  // patchy clumps: some areas taller and denser
  vec2 clumpCell = floor(base * 0.42 + vec2(sin(base.y * .11), cos(base.x * .09)) * .35);
  float clump = hash12(clumpCell);
  vFade = fade;

  float H;
  if (uPlumeMode > 0.5) {
    float near = smoothstep(3.5, 7.0, length(base - uCam.xz));
    H = (1.25 + vRand * 0.75) * smoothstep(0.35, 0.6, clump) * dens * fade * near;
  } else {
    H = (0.42 + clump * 0.68 + vRand * 0.12) * mix(0.35, 1.0, dens) * fade;
  }

  float farRing = smoothstep(15.0, 26.0, length(base - uCam.xz));
  vLod = farRing;
  float width = (uPlumeMode > 0.5 ? 0.11 : 0.055 + vRand2 * 0.03) * mix(1.0, 1.55, farRing);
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
  vec3 wind = sampleWind(base);
  vec2 windDir = wind.xy;
  float w = wind.z * uWind;
  vWindV = wind.z;
  vPatch = fbm(base * 0.035 + 3.0);
  float bend = t * t;
  float clumpAngle = hash12(clumpCell + 9.1) * 6.2831;
  vec2 lean = vec2(cos(clumpAngle), sin(clumpAngle)) * 0.13;
  vec2 disp = (windDir * w * (uPlumeMode > 0.5 ? 0.75 : 0.5) + lean) * bend * H;
  if (uPlumeMode > .5) disp += windDir * sin(uTime * 1.6 + base.x * .11 + base.y * .08 - 1.05) * .12 * bend * H;

  // A fading world-space trail bends blades outward and down.
  vec3 trail = sampleTrail(base);
  disp += trail.xy * trail.z * bend * H * 1.35;
  disp *= 1.0 - trail.z * .38;

  p.xz += disp;
  p.y -= dot(disp, disp) * 0.45 / max(H, 0.2) * t;

  vec2 localN = mat2(ca, -sa, sa, ca) * vec2(position.x * .95, 1.0);
  vBladeNormal = normalize(vec3(localN.x, 0.0, localN.y));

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
uniform sampler2D uFiberAtlas;
varying float vT;
varying float vRand;
varying float vRand2;
varying vec3 vWorld;
varying vec2 vUv;
varying float vFade;
varying float vWindV;
varying float vPatch;
varying vec3 vBladeNormal;
varying float vLod;

void main(){
  if (uPlumeMode < .5 && vLod > 0.0 && vRand2 < vLod * .48) discard;
  vec3 V = normalize(vWorld - cameraPosition);
  float back = pow(max(dot(V, uSunDir), 0.0), 2.5);
  float alpha = 1.0;
  vec3 col;

  if (uPlumeMode > 0.5) {
    float head = smoothstep(0.5, 0.62, vT);
    // feathery head: fine fibres along the plume, ragged edge
    float edge = abs(vUv.x - 0.5) * 2.0;
    // soft fibres: fine streaks along the plume with a frayed outline
    float fib = texture2D(uFiberAtlas, vec2(fract(vUv.x * 1.35 + vRand), vT)).a;
    float fray = vnoise(vec2(vT * 60.0, vRand * 30.0));
    float a = head * (1.0 - smoothstep(0.55, 1.0, edge + fray * 0.35)) * smoothstep(0.12, 0.52, fib + vnoise(vec2(vUv.x * 24.0, vT * 18.0)) * .18);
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
    vec3 N = normalize(gl_FrontFacing ? vBladeNormal : -vBladeNormal);
    float sheen = pow(max(dot(reflect(-uSunDir, N), -V), 0.0), 26.0);
    col += uSunColor * back * vT * vT * 1.1 * uTranslucency + uSunColor * sheen * .24;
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
uniform float uFirefly;
varying vec3 vWorld;
void main(){
  float pathD = abs(vWorld.x - pathX(vWorld.z));
  float n = fbm(vWorld.xz * 0.35);
  float dist = length(vWorld - cameraPosition);
  // far away the grass reads as a field colour, close up we see soil between blades
  vec3 field = mix(uGround, mix(uGrassBase, uGrassTip, 0.45), smoothstep(10.0, 40.0, dist));
  field *= 0.75 + 0.5 * n;
  vec3 dirt = mix(uGround * 1.8, uAmbient, 0.35) * (0.8 + 0.4 * n);
  float trail = 1.0 - smoothstep(0.6, 1.6, pathD + (n - 0.5) * 0.8);
  vec3 col = mix(field, dirt, trail);
  col *= uAmbient * 0.7 + 0.6;
  vec2 glowCell = floor(vWorld.xz * .2);
  vec2 glowCenter = (glowCell + vec2(hash12(glowCell + 3.1), hash12(glowCell + 8.7))) * 5.0;
  float glow = exp(-dot(vWorld.xz - glowCenter, vWorld.xz - glowCenter) * .42) * step(.87, hash12(glowCell + 14.2));
  glow *= (.72 + .28 * sin(uTime * 1.8 + hash12(glowCell) * 18.0)) * uFirefly;
  col += vec3(.12,.36,.46) * glow * .48;
  col = applyFog(col, vWorld, cameraPosition);
  // The grass instances end before the terrain mesh. Blend that exposed
  // ground into aerial haze early, so it cannot become a dark horizontal
  // strip at the end of the hero field.
  float horizonFade = smoothstep(60.0, 132.0, dist) * .34;
  vec3 horizonGround = mix(uFogColor, uHorizon, .42);
  col = mix(col, horizonGround, horizonFade);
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
  // GLSL smoothstep requires ordered edges; reverse ramps are undefined on
  // several mobile drivers and were producing a dark one-pixel horizon seam.
  float mist = 1.0 - smoothstep(0.0, 0.42, k);
  // Fully dissolve the foot of each overlapping ridge into aerial haze. This
  // closes the dark hairline where its silhouette meets the distant field.
  vec3 col = mix(base, haze, clamp(uDepth * 0.30 + mist * 0.9, 0.0, 1.0));
  // backlit rim along the ridge line
  col += uSunColor * smoothstep(0.92, 1.0, k) * s * 0.42 * (1.0 - uNight * 0.4);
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
attribute float aLeafType;
attribute float aPhase;
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vColor;
varying float vSway;
varying float vSeed;
varying float vLeafType;
varying float vPhase;
varying vec2 vUv;
void main(){
  vColor = aColor;
  vSway = aSway;
  vSeed = aSeed;
  vLeafType = aLeafType;
  vPhase = aPhase;
  vUv = uv;
  mat4 m = modelMatrix * instanceMatrix;
  vec4 wp = m * vec4(position, 1.0);
  float ph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.17;
  vec3 wind = sampleWind(wp.xz);
  float branch = sin(uTime * 1.35 + ph + aPhase + position.y * .16) * .08;
  float flutter = aSeed > 0.0 ? sin(uTime * 5.0 + aSeed * 40.0 + aPhase) * 0.045 : 0.0;
  vec2 bend = wind.xy * wind.z * (0.10 + branch + flutter) * aSway;
  wp.xz += bend;
  vWorld = wp.xyz;
  vNormalW = normalize(mat3(m) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const treeFrag = /* glsl */ `
${common}
uniform float uTranslucency;
uniform sampler2D uLeafAtlas;
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vColor;
varying float vSway;
varying float vSeed;
varying float vLeafType;
varying vec2 vUv;
void main(){
  bool leaf = vSeed >= 0.0;
  float camD = length(vWorld - cameraPosition);
  float edgeShade = 1.0;
  if (leaf) {
    vec2 atlasUv=vec2((clamp(vLeafType,0.0,3.0)+vUv.x)*.25,vUv.y);
    float mask=texture2D(uLeafAtlas,atlasUv).a;
    // Crisp cutouts keep distant crowns from turning into soft transparent
    // card noise. Full cards stay present so silhouettes do not flicker.
    float cutoff=mix(.22,.38,smoothstep(40.0,150.0,camD));
    if(mask<cutoff) discard;
    edgeShade=mix(.82,1.0,smoothstep(.28,.82,mask));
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
  // Preserve the tree silhouette through the fog; the previous full fog mix
  // made mid-distance trees read as blurred grey blobs.
  vec3 fogged = applyFog(col, vWorld, cameraPosition);
  col = mix(col, fogged, mix(.92,.42,smoothstep(34.0,145.0,camD)));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/** Camera-facing procedural tree impostor for the far LOD ring. */
export const treeImpostorVert = /* glsl */ `
${common}
varying vec2 vUv;
varying vec3 vWorld;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vec3 wind = sampleWind(wp.xz);
  wp.xz += wind.xy * wind.z * position.y * .08;
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const treeImpostorFrag = /* glsl */ `
${common}
uniform float uSpecies;
uniform vec3 uBaseColor;
varying vec2 vUv;
varying vec3 vWorld;
float ell(vec2 p, vec2 c, vec2 r){
  return 1.0 - smoothstep(.94, 1.04, length((p-c)/r));
}
void main(){
  float d = length(vWorld - cameraPosition);
  if(d < 108.0) discard;
  vec2 p = vec2(vUv.x-.5, vUv.y);
  float trunk = (1.0-smoothstep(.018,.027,abs(p.x))) * step(.06,vUv.y) * (1.0-step(.46,vUv.y));
  float crown = 0.0;
  if(uSpecies < .5){ // pine: tiered, tapered silhouette
    for(int i=0;i<4;i++){
      float y=.34+float(i)*.16;
      float radius=.34-float(i)*.055;
      float band=1.0-smoothstep(radius,radius+.025,abs(p.x));
      crown=max(crown,band*step(y-.14,vUv.y)*(1.0-step(y+.16,vUv.y)));
    }
  } else if(uSpecies < 1.5){ // ginkgo: dense, rounded fan crown
    crown=max(max(ell(vUv,vec2(.5,.70),vec2(.29,.24)),ell(vUv,vec2(.31,.59),vec2(.19,.18))),ell(vUv,vec2(.69,.59),vec2(.19,.18)));
  } else if(uSpecies < 2.5){ // maple: broad umbrella
    crown=max(ell(vUv,vec2(.5,.66),vec2(.39,.24)),ell(vUv,vec2(.5,.49),vec2(.28,.15)));
  } else { // sakura: airy blossom clusters
    crown=max(max(ell(vUv,vec2(.34,.64),vec2(.22,.20)),ell(vUv,vec2(.66,.64),vec2(.22,.20))),max(ell(vUv,vec2(.5,.76),vec2(.24,.18)),ell(vUv,vec2(.5,.51),vec2(.18,.15))));
  }
  float alpha=max(trunk,crown);
  alpha*=smoothstep(108.0,124.0,d);
  if(alpha<.38) discard;
  vec3 wind=sampleWind(vWorld.xz);
  vec3 leaf= uBaseColor * (.78 + .24*vUv.y + .12*sin(vUv.x*43.0+vUv.y*31.0));
  leaf *= uAmbient * .72 + uSunColor * max(dot(normalize(vec3(-.25,.75,.4)),normalize(uSunDir)),0.0)*.42;
  vec3 bark=mix(uBaseColor,vec3(.16,.11,.10),.72)*(.55+uAmbient*.45);
  vec3 col=mix(leaf,bark,trunk);
  col=applyFog(col,vWorld,cameraPosition);
  gl_FragColor=vec4(col,alpha);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Spider lilies ───────────────────────── */

export const lilyVert = /* glsl */ `
${common}
attribute vec3 aPos;     // world x, z, rand
attribute float aPart;
uniform float uWind;
uniform float uCosmos;
varying vec2 vUv;
varying vec3 vWorld;
varying float vRand;
varying float vPart;
void main(){
  vUv = uv; vRand = aPos.z; vPart = aPart;
  float h = terrainH(aPos.xy);
  float size = mix(.24 + aPos.z * .05, .32 + aPos.z * .05, uCosmos);
  vec3 p = position * size;
  vec3 wind = sampleWind(aPos.xy);
  float sway = sin(uTime * 1.3 + aPos.x * .19 + aPos.y * .11);
  p.xz += wind.xy * wind.z * (p.y + .25) * .22 * uWind;
  p.x += sway * .025 * p.y;
  p.y += .56 + aPos.z * .1;
  vec3 world = vec3(aPos.x, h, aPos.y) + p;
  vWorld = world;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

export const lilyFrag = /* glsl */ `
${common}
uniform float uTranslucency;
uniform float uCosmos;
uniform vec3 uLeaf;
uniform vec3 uPlume;
uniform vec3 uGrassBase;
uniform vec3 uGrassTip2;
varying vec2 vUv;
varying vec3 vWorld;
varying float vRand;
varying float vPart;
void main(){
  float edge = abs(vUv.x - .5) * 2.0;
  if (vPart < .5 && edge > .94) discard;
  vec3 cosmosPetal = vRand < .34 ? vec3(.95,.31,.42) : vRand < .67 ? vec3(.98,.88,.72) : vec3(.98,.69,.25);
  vec3 petal = mix(uLeaf, cosmosPetal, uCosmos);
  vec3 blossom = vPart > 1.5 ? mix(uGrassBase,uGrassTip2,.45) : mix(petal, mix(uPlume, vec3(1.0,.73,.3), .55), vPart);
  vec3 V = normalize(vWorld - cameraPosition);
  float back = pow(max(dot(V, uSunDir), 0.0), 2.5);
  vec3 col = blossom * (uAmbient * .72 + .62);
  col += uSunColor * back * (.32 + .5 * uTranslucency);
  col = applyFog(col, vWorld, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* ───────────────────────── Falling leaves / petals ───────────────────────── */

export const leafVert = /* glsl */ `
${common}
attribute vec4 aSeed;
attribute vec3 aOrigin;
uniform vec3 uCam;
varying float vShade;
varying vec2 vUv;
varying vec3 vWorld;
varying float vLife;
mat3 rot(vec3 a){
  vec3 s = sin(a), c = cos(a);
  return mat3(c.y*c.z, c.y*s.z, -s.y,
              s.x*s.y*c.z - c.x*s.z, s.x*s.y*s.z + c.x*c.z, s.x*c.y,
              c.x*s.y*c.z + s.x*s.z, c.x*s.y*s.z - s.x*c.z, c.x*c.y);
}
void main(){
  vUv = uv;
  float t = mod(uTime * (0.32 + aSeed.w * 0.22) + aSeed.w * 5.8, 5.8);
  float fall = min(t, 4.4);
  vec3 wp = aOrigin + vec3((aSeed.x-.5)*4.0, 0.0, (aSeed.z-.5)*4.0);
  vec3 wind = sampleWind(wp.xz);
  wp.xz += wind.xy * wind.z * fall * .48 + vec2(sin(t*1.8+aSeed.y*13.0),cos(t*1.3+aSeed.x*11.0)) * .22 * sin(min(t,4.4));
  wp.y = max(aOrigin.y + aSeed.y * 1.4 - fall, terrainH(wp.xz) + .025);
  vec3 a = vec3(t * 1.8 + aSeed.x * 9.0, t * 1.4 + aSeed.y * 9.0, t * 1.2);
  a *= 1.0 - smoothstep(4.3, 5.8, t);
  vec3 lp = rot(a) * (position * (0.07 + aSeed.w * 0.05));
  vLife = t;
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
varying float vLife;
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
  gl_FragColor = vec4(col, uLeafAmount * mix(1.0, .45, smoothstep(4.25, 5.8, vLife)));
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
  vec3 wind = sampleWind(wp.xz);
  wp.xz += wind.xy * wind.z * .75;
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
  float a = 1.0 - smoothstep(0.0, 0.5, d);
  a = pow(a, 2.2) * vBlink * uFirefly;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vec3(1.0, 0.8, 0.4) * 3.2 * a, a);
}
`;

/* ───────────────────────── Butterflies and dusk birds ───────────────────────── */
export const butterflyVert = /* glsl */ `
${common}
attribute vec4 aSeed;
uniform vec3 uCam;
uniform float uPixelRatio;
uniform vec3 uMouse;
uniform float uProgress;
varying float vFlap;
varying float vSeason;
void main(){
  vec3 box=vec3(34.0,5.0,38.0);
  float t=uTime*.22+aSeed.w*18.0;
  vec3 p=aSeed.xyz*box+vec3(sin(t+aSeed.x*8.0)*1.2, sin(t*2.1+aSeed.y*7.0)*.45, cos(t*.8+aSeed.z*8.0)*1.2);
  vec3 minC=vec3(uCam.x-box.x*.5,uCam.y-2.0,uCam.z-box.z+5.0);
  vec3 wp=minC+mod(p,box);
  vec3 wind=sampleWind(wp.xz); wp.xz+=wind.xy*wind.z*.35;
  vec2 cursor=wp.xz-uMouse.xz; float avoid=exp(-dot(cursor,cursor)*.2);
  wp.xz+=normalize(cursor+vec2(.001))*avoid*.8;
  wp.y+=terrainH(wp.xz)+.8;
  vFlap=.28+.72*abs(sin(uTime*15.0+aSeed.w*50.0));
  float gold=1.0-smoothstep(.24,.31,uProgress);
  float dawn=smoothstep(.82,.9,uProgress);
  vSeason=max(gold,dawn)*(1.0-uNight);
  vec4 mv=viewMatrix*vec4(wp,1.0); gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp((12.0+aSeed.w*8.0)*uPixelRatio/-mv.z*8.0,2.0,22.0);
}
`;

export const butterflyFrag = /* glsl */ `
varying float vFlap; varying float vSeason;
void main(){
  vec2 q=(gl_PointCoord-.5)*2.0; q.x/=max(vFlap,.18);
  float wing=max(length((q-vec2(-.28,0.0))*vec2(.78,1.25)),length((q-vec2(.28,0.0))*vec2(.78,1.25)));
  float wings=1.0-smoothstep(.48,.68,wing);
  float body=1.0-smoothstep(.055,.12,length(q));
  float a=max(wings,body)*vSeason;
  if(a<.08) discard;
  vec3 col=mix(vec3(.96,.68,.24),vec3(.96,.83,.61),smoothstep(0.0,1.0,gl_PointCoord.y));
  gl_FragColor=vec4(col,a);
}
`;

export const birdVert = /* glsl */ `
${common}
attribute vec4 aSeed; uniform vec3 uCam; uniform float uPixelRatio;
uniform float uProgress;
varying float vSeason;
void main(){
  float t=fract(uTime*.045+aSeed.w*.22);
  float side=step(.5,aSeed.x)*2.0-1.0;
  vec3 wp=vec3(uCam.x-side*38.0+t*side*76.0, uCam.y+4.0+aSeed.y*9.0+sin(t*6.283+aSeed.z*8.0)*1.1, uCam.z-22.0-aSeed.z*18.0);
  vec3 wind=sampleWind(wp.xz); wp.xz+=wind.xy*wind.z*.3;
  vSeason=smoothstep(.27,.34,uProgress)*(1.0-smoothstep(.47,.55,uProgress));
  vec4 mv=viewMatrix*vec4(wp,1.0);gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp((9.0+aSeed.w*6.0)*uPixelRatio/-mv.z*8.0,2.0,18.0);
}
`;

export const birdFrag = /* glsl */ `
varying float vSeason;
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.0,1.0);return length(p-a-h*d);}
void main(){vec2 p=gl_PointCoord;float d=min(seg(p,vec2(.08,.62),vec2(.5,.3)),seg(p,vec2(.5,.3),vec2(.92,.62)));float a=(1.0-smoothstep(.045,.09,d))*vSeason;if(a<.08)discard;gl_FragColor=vec4(vec3(.035,.035,.05),a);}
`;

export const rockVert = /* glsl */ `
${common}
varying vec3 vWorld; varying vec3 vNormal;
void main(){mat4 m=modelMatrix*instanceMatrix;vec4 wp=m*vec4(position,1.0);vWorld=wp.xyz;vNormal=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*wp;}
`;

export const rockFrag = /* glsl */ `
${common}
uniform vec3 uGround;varying vec3 vWorld;varying vec3 vNormal;
void main(){
  vec3 N=normalize(vNormal);
  float light=.35+.65*max(dot(N,normalize(uSunDir+vec3(0,.3,0))),0.0);
  float grain=.82+.18*fbm(vWorld.xz*4.0);
  vec3 col=mix(uGround*.55,uAmbient*.72,.35)*light*grain;
  col=applyFog(col,vWorld,cameraPosition);
  gl_FragColor=vec4(col,1.0);
  #include <colorspace_fragment>
}
`;
