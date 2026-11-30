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
    zenith: '#9b5730',
    mid: '#d78432',
    horizon: '#ffc45b',
    fog: '#bd7c36',
    fogDensity: 0.013,
    sun: '#ff9e24',
    sunDir: [-0.22, 0.075, -1],
    sunSize: 1,
    ambient: '#69401f',
    grassBase: '#201303',
    grassTip: '#b87516',
    grassTip2: '#80500c',
    plume: '#ffd277',
    ground: '#241606',
    hillNear: '#633916',
    hillFar: '#a85e20',
    cloud: '#ffcf78',
    leaf: '#e8a900',
    leafAmount: 1,
    firefly: 0,
    night: 0,
    translucency: 1,
    bloom: 0.32,
    ink: '#fff6e8',
  },
  {
    // II · Dusk — spider lilies under a pink sky
    at: 0.36,
    zenith: '#8c4a72',
    mid: '#c56d80',
    horizon: '#f7a17d',
    fog: '#694250',
    fogDensity: 0.016,
    sun: '#ff7650',
    sunDir: [0.42, 0.018, -1],
    sunSize: 1.25,
    ambient: '#382234',
    grassBase: '#100b13',
    grassTip: '#762c35',
    grassTip2: '#4d202e',
    plume: '#f4a18a',
    ground: '#160d16',
    hillNear: '#2e1a2c',
    hillFar: '#5d3142',
    cloud: '#e57d83',
    leaf: '#e21e32',
    leafAmount: 0.75,
    firefly: 0.1,
    night: 0,
    translucency: 0.8,
    bloom: 0.48,
    ink: '#fff2f0',
  },
  {
    // between dusk and night: blue hour, the last pink on the horizon
    at: 0.52,
    zenith: '#101a39',
    mid: '#273457',
    horizon: '#9d5362',
    fog: '#303048',
    fogDensity: 0.015,
    sun: '#e87860',
    sunDir: [0.45, -0.02, -1],
    sunSize: 1.1,
    ambient: '#20243e',
    grassBase: '#080911',
    grassTip: '#34324f',
    grassTip2: '#29233d',
    plume: '#aa829b',
    ground: '#0c0b13',
    hillNear: '#14172b',
    hillFar: '#303653',
    cloud: '#bd697b',
    leaf: '#d43b45',
    leafAmount: 0.3,
    firefly: 0.6,
    night: 0.5,
    translucency: 0.5,
    bloom: 0.5,
    ink: '#f4eefa',
  },
  {
    // III · Night — moon over the bay, fireflies
    at: 0.68,
    zenith: '#030916',
    mid: '#09172b',
    horizon: '#1c3850',
    fog: '#101f31',
    fogDensity: 0.014,
    sun: '#a9c9e8',
    sunDir: [-0.18, 0.4, -1],
    sunSize: 0.55,
    ambient: '#142238',
    grassBase: '#02050a',
    grassTip: '#203c57',
    grassTip2: '#315571',
    plume: '#8fb7d1',
    ground: '#040810',
    hillNear: '#091525',
    hillFar: '#1b3450',
    cloud: '#456987',
    leaf: '#daeaff',
    leafAmount: 0,
    firefly: 1,
    night: 1,
    translucency: 0.35,
    bloom: 0.7,
    ink: '#e8f1fa',
  },
  {
    // IV · Dawn — white pampas in mist
    at: 1,
    zenith: '#376aa6',
    mid: '#688eae',
    horizon: '#dda94f',
    fog: '#7e7959',
    fogDensity: 0.01,
    sun: '#d99c3d',
    sunDir: [0.3, 0.12, -1],
    sunSize: 1.15,
    ambient: '#4b6034',
    grassBase: '#111a08',
    grassTip: '#6e8425',
    grassTip2: '#435a19',
    plume: '#e8d19e',
    ground: '#161f0d',
    hillNear: '#34452d',
    hillFar: '#5f735e',
    cloud: '#bdc4bc',
    leaf: '#e3b64c',
    leafAmount: 0.6,
    firefly: 0,
    night: 0,
    translucency: 0.32,
    bloom: 0.16,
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
  uProgress: uniform(0),
  uWindField: uniform(null as THREE.Texture | null),
  uWindOrigin: uniform(new THREE.Vector2()),
  uWindSize: uniform(64),
  uTrailMap: uniform(null as THREE.Texture | null),
  uTrailOrigin: uniform(new THREE.Vector2()),
  uTrailSize: uniform(28),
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
