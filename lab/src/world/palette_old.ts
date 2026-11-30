import * as THREE from 'three';

/**
 * Time-of-day keyframes. Colours are sampled from Doha's Ghost of Tsushima
 * reference set (band palettes extracted with k-means), then tuned by eye.
 *
 *   golden  ← refs 05 (ginkgo fog), 12 (dust silhouette), 07, 19
 *   dusk    ← refs 08 (pink sky, red lilies), 18 (lily pond), 20 (crimson)
 *   night   ← refs 14 (moonlit bay), 02 (blue night, embers)
 *   dawn    ← refs 03 (white pampas mist), 21 (flower field), 09
 */
type Key = {
  at: number;
  zenith: string;
  mid: string;
  horizon: string;
  fog: string;
  fogDensity: number;
  sun: string;
  sunDir: [number, number, number];
  sunSize: number;
  ambient: string;
  grassBase: string;
  grassTip: string;
  grassTip2: string;
  plume: string;
  ground: string;
  hillNear: string;
  hillFar: string;
  cloud: string;
  leaf: string;
  leafAmount: number;
  firefly: number;
  night: number;
  translucency: number;
  bloom: number;
  ink: string;
};

export const KEYS: Key[] = [
  {
    // I · Golden hour
    at: 0,
    zenith: '#d99a5c',
    mid: '#f2bf7e',
    horizon: '#ffe3b4',
    fog: '#efc287',
    fogDensity: 0.016,
    sun: '#ffb24a',
    sunDir: [-0.22, 0.075, -1],
    sunSize: 1,
    ambient: '#9a6a3a',
    grassBase: '#2e1d06',
    grassTip: '#d39436',
    grassTip2: '#a8691a',
    plume: '#ffe0a0',
    ground: '#3a260a',
    hillNear: '#8a5a24',
    hillFar: '#c98d4c',
    cloud: '#fff1d6',
    leaf: '#f4b52e',
    leafAmount: 1,
    firefly: 0,
    night: 0,
    translucency: 1,
    bloom: 0.55,
    ink: '#fff6e8',
  },
  {
    // II · Dusk — spider lilies under a pink sky
    at: 0.36,
    zenith: '#35609a',
    mid: '#8f88b4',
    horizon: '#f6aa9c',
    fog: '#c7a1b2',
    fogDensity: 0.02,
    sun: '#ff8a6a',
    sunDir: [0.42, 0.018, -1],
    sunSize: 1.25,
    ambient: '#5a4a6a',
    grassBase: '#141119',
    grassTip: '#5d3a4a',
    grassTip2: '#3a2a3c',
    plume: '#f0c4c0',
    ground: '#1c1620',
    hillNear: '#3b2c44',
    hillFar: '#7c6a8e',
    cloud: '#ffb3b8',
    leaf: '#c4283a',
    leafAmount: 0.75,
    firefly: 0.1,
    night: 0,
    translucency: 0.8,
    bloom: 0.8,
    ink: '#fff2f0',
  },
  {
    // between dusk and night: blue hour, the last pink on the horizon
    at: 0.52,
    zenith: '#16234a',
    mid: '#36396a',
    horizon: '#b8707c',
    fog: '#474064',
    fogDensity: 0.019,
    sun: '#ff7a6a',
    sunDir: [0.45, -0.02, -1],
    sunSize: 1.1,
    ambient: '#2e2c4c',
    grassBase: '#0a0910',
    grassTip: '#3c3254',
    grassTip2: '#2a2a4a',
    plume: '#bca8cc',
    ground: '#0e0c14',
    hillNear: '#1a1830',
    hillFar: '#4c4872',
    cloud: '#e08a9a',
    leaf: '#c4283a',
    leafAmount: 0.3,
    firefly: 0.6,
    night: 0.5,
    translucency: 0.5,
    bloom: 0.85,
    ink: '#f4eefa',
  },
  {
    // III · Night — moon over the bay, fireflies
    at: 0.68,
    zenith: '#07122a',
    mid: '#10213d',
    horizon: '#2c4f6c',
    fog: '#17304a',
    fogDensity: 0.019,
    sun: '#cfe2f2',
    sunDir: [-0.18, 0.4, -1],
    sunSize: 0.55,
    ambient: '#1c3048',
    grassBase: '#04070d',
    grassTip: '#25435c',
    grassTip2: '#34596f',
    plume: '#9ab9cc',
    ground: '#070c14',
    hillNear: '#0e1a2b',
    hillFar: '#24405a',
    cloud: '#5f7c96',
    leaf: '#ffffff',
    leafAmount: 0,
    firefly: 1,
    night: 1,
    translucency: 0.35,
    bloom: 1.1,
    ink: '#e8f1fa',
  },
  {
    // IV · Dawn — white pampas in mist
    at: 1,
    zenith: '#8fa8cc',
    mid: '#c9d0de',
    horizon: '#eee8da',
    fog: '#d9d8cc',
    fogDensity: 0.021,
    sun: '#fff0d0',
    sunDir: [0.3, 0.12, -1],
    sunSize: 1.4,
    ambient: '#a8ab94',
    grassBase: '#1c260a',
    grassTip: '#a6b064',
    grassTip2: '#738636',
    plume: '#f7f7ee',
    ground: '#3a4418',
    hillNear: '#6f7a62',
    hillFar: '#aab1ac',
    cloud: '#ffffff',
    leaf: '#fbf6ee',
    leafAmount: 0.6,
    firefly: 0,
    night: 0,
    translucency: 0.7,
    bloom: 0.4,
    ink: '#1c2314',
  },
];

export const CHAPTERS = [
  { at: 0, numeral: 'I', name: 'Golden hour', clock: [17, 40] },
  { at: 0.36, numeral: 'II', name: 'Dusk', clock: [19, 5] },
  { at: 0.68, numeral: 'III', name: 'Night', clock: [23, 30] },
  { at: 1, numeral: 'IV', name: 'Dawn', clock: [29, 20] }, // 05:20 next day
] as const;

const colorKeys = [
  'zenith', 'mid', 'horizon', 'fog', 'sun', 'ambient', 'grassBase', 'grassTip',
  'grassTip2', 'plume', 'ground', 'hillNear', 'hillFar', 'cloud', 'leaf',
] as const;
const numKeys = ['fogDensity', 'sunSize', 'leafAmount', 'firefly', 'night', 'translucency', 'bloom'] as const;

type ColorKey = (typeof colorKeys)[number];
type NumKey = (typeof numKeys)[number];

const parsed = KEYS.map((k) => {
  const c = {} as Record<ColorKey, THREE.Color>;
  for (const key of colorKeys) c[key] = new THREE.Color(k[key]);
  return { k, c, dir: new THREE.Vector3(...k.sunDir).normalize() };
});

const uniform = <T,>(value: T) => ({ value });

/** Global uniforms shared by every material in the world (same objects). */
export const U = {
  uTime: uniform(0),
  uZenith: uniform(new THREE.Color()),
  uMid: uniform(new THREE.Color()),
  uHorizon: uniform(new THREE.Color()),
  uFogColor: uniform(new THREE.Color()),
  uFogDensity: uniform(0.02),
  uSunColor: uniform(new THREE.Color()),
  uSunDir: uniform(new THREE.Vector3(0, 0.1, -1)),
  uSunSize: uniform(1),
  uAmbient: uniform(new THREE.Color()),
  uGrassBase: uniform(new THREE.Color()),
  uGrassTip: uniform(new THREE.Color()),
  uGrassTip2: uniform(new THREE.Color()),
  uPlume: uniform(new THREE.Color()),
  uGround: uniform(new THREE.Color()),
  uHillNear: uniform(new THREE.Color()),
  uHillFar: uniform(new THREE.Color()),
  uCloud: uniform(new THREE.Color()),
  uLeaf: uniform(new THREE.Color()),
  uLeafAmount: uniform(1),
  uFirefly: uniform(0),
  uNight: uniform(0),
  uTranslucency: uniform(1),
  uMouse: uniform(new THREE.Vector3(0, 0, -9999)),
  uGust: uniform(0),
  uWind: uniform(1),
};

export const extra = { bloom: 0.9, ink: new THREE.Color('#fff6e8') };

const inkColors = KEYS.map((k) => new THREE.Color(k.ink));
const tmpDir = new THREE.Vector3();

/** Smoothly sample the palette at progress p and write into U. */
export function applyPalette(p: number) {
  let i = 0;
  while (i < parsed.length - 2 && p > parsed[i + 1].k.at) i++;
  const a = parsed[i];
  const b = parsed[i + 1];
  let t = (p - a.k.at) / (b.k.at - a.k.at);
  t = Math.min(Math.max(t, 0), 1);
  // hold each look for a while, then cross-fade (sections sit on the holds)
  t = smootherstep(Math.min(Math.max((t - 0.18) / 0.64, 0), 1));

  const set = (name: ColorKey, target: THREE.Color) => target.copy(a.c[name]).lerp(b.c[name], t);
  set('zenith', U.uZenith.value);
  set('mid', U.uMid.value);
  set('horizon', U.uHorizon.value);
  set('fog', U.uFogColor.value);
  set('sun', U.uSunColor.value);
  set('ambient', U.uAmbient.value);
  set('grassBase', U.uGrassBase.value);
  set('grassTip', U.uGrassTip.value);
  set('grassTip2', U.uGrassTip2.value);
  set('plume', U.uPlume.value);
  set('ground', U.uGround.value);
  set('hillNear', U.uHillNear.value);
  set('hillFar', U.uHillFar.value);
  set('cloud', U.uCloud.value);
  set('leaf', U.uLeaf.value);

  const n = (name: NumKey) => a.k[name] + (b.k[name] - a.k[name]) * t;
  U.uFogDensity.value = n('fogDensity');
  U.uSunSize.value = n('sunSize');
  U.uLeafAmount.value = n('leafAmount');
  U.uFirefly.value = n('firefly');
  U.uNight.value = n('night');
  U.uTranslucency.value = n('translucency');
  extra.bloom = n('bloom');
  extra.ink.copy(inkColors[i]).lerp(inkColors[i + 1], t);

  tmpDir.copy(a.dir).lerp(b.dir, t).normalize();
  U.uSunDir.value.copy(tmpDir);
}

function smootherstep(x: number) {
  return x * x * x * (x * (x * 6 - 15) + 10);
}
