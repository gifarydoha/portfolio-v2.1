import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Seeded RNG so the world is identical on every load. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A single blade: x in [-0.5, 0.5], y (=t) in [0, 1], tapering to a point. */
export function bladeGeometry(segments: number) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    if (i < segments) {
      pos.push(-0.5, t, 0, 0.5, t, 0);
      uv.push(0, t, 1, t);
    } else {
      pos.push(0, 1, 0);
      uv.push(0.5, 1);
    }
  }
  for (let i = 0; i < segments - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const last = (segments - 1) * 2;
  idx.push(last, last + 1, last + 2);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Plume: a ribbon with full width rows so the feather shape is drawn in the fragment shader. */
export function plumeGeometry(segments: number) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    pos.push(-0.5, t, 0, 0.5, t, 0);
    uv.push(0, t, 1, t);
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/* ───────────────────────── Trees ───────────────────────── */

type Loft = { geo: THREE.BufferGeometry };

/** Tapered tube along a curve. */
function loft(curve: THREE.Curve<THREE.Vector3>, r0: number, r1: number, rings: number, sides: number): Loft {
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const frames = curve.computeFrenetFrames(rings, false);
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const c = curve.getPointAt(t);
    const r = THREE.MathUtils.lerp(r0, r1, Math.pow(t, 0.8));
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const n = N.clone().multiplyScalar(Math.cos(a)).add(B.clone().multiplyScalar(Math.sin(a)));
      pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
      nor.push(n.x, n.y, n.z);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      idx.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setIndex(idx);
  return { geo };
}

/**
 * Foliage pad as a cloud of soft-edged leaf cards. Each card carries a
 * "spherical" normal (from the pad centre) so the clump shades as one soft
 * volume, and the fragment shader cuts a ragged leafy outline into it.
 */
function pad(center: THREE.Vector3, rx: number, ry: number, rz: number, rand: () => number, cards: number, flatTop: boolean) {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const seed: number[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const corners = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ];
  const cu = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 0],
    [1, 1],
    [0, 1],
  ];
  const v = new THREE.Vector3();
  for (let i = 0; i < cards; i++) {
    // point in an ellipsoid shell, biased to the upper half for pine pads
    const u = rand() * Math.PI * 2;
    let y = rand() * 2 - 1;
    if (flatTop) y = y * 0.75 + 0.2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const shell = 0.55 + rand() * 0.45;
    const local = new THREE.Vector3(Math.cos(u) * r * shell, y * shell, Math.sin(u) * r * shell);
    const c = new THREE.Vector3(center.x + local.x * rx, center.y + local.y * ry, center.z + local.z * rz);
    const n = new THREE.Vector3(local.x / rx, local.y / ry, local.z / rz).normalize();
    const size = (0.55 + rand() * 0.5) * Math.min(rx, rz) * 0.95;
    e.set(rand() * Math.PI, rand() * Math.PI * 2, rand() * Math.PI);
    q.setFromEuler(e);
    const sd = rand();
    for (let k = 0; k < 6; k++) {
      v.set(corners[k][0] * size, corners[k][1] * size, 0).applyQuaternion(q).add(c);
      pos.push(v.x, v.y, v.z);
      nor.push(n.x, n.y, n.z);
      uv.push(cu[k][0], cu[k][1]);
      seed.push(sd);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  return g;
}

function withAttrs(g: THREE.BufferGeometry, color: THREE.Color, sway: (y: number, isLeaf: boolean) => number, isLeaf: boolean) {
  const g2 = g.index ? g.toNonIndexed() : g;
  const n = g2.attributes.position.count;
  const col = new Float32Array(n * 3);
  const sw = new Float32Array(n);
  const p = g2.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    col[i * 3] = color.r;
    col[i * 3 + 1] = color.g;
    col[i * 3 + 2] = color.b;
    sw[i] = sway(p.getY(i), isLeaf);
  }
  g2.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g2.setAttribute('aSway', new THREE.BufferAttribute(sw, 1));
  if (!isLeaf) {
    // bark: uv at the card centre so the leaf mask never cuts it; seed -1 marks bark
    g2.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2).fill(0.5), 2));
    g2.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(n).fill(-1), 1));
  }
  return g2;
}

export type TreeKind = 'pine' | 'broad';

/**
 * Japanese black pine: leaning, slightly twisted trunk with a few
 * horizontal branches ending in flat cloud pads.
 * Broadleaf (ginkgo / maple): shorter trunk, rounder, denser crown.
 */
export function treeGeometry(kind: TreeKind, seed: number, leafColor: THREE.Color) {
  const rand = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const bark = new THREE.Color('#2a1d14');
  const H = kind === 'pine' ? 7 + rand() * 4 : 5.5 + rand() * 2.5;
  const leanX = (rand() - 0.5) * (kind === 'pine' ? 2.6 : 1);
  const leanZ = (rand() - 0.5) * 1.2;
  const trunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.3, 0),
    new THREE.Vector3(leanX * 0.15 + (rand() - 0.5) * 0.4, H * 0.35, leanZ * 0.2),
    new THREE.Vector3(leanX * 0.6 + (rand() - 0.5) * 0.5, H * 0.7, leanZ * 0.6),
    new THREE.Vector3(leanX, H, leanZ),
  ]);
  const sway = (y: number, isLeaf: boolean) => (isLeaf ? Math.min(1, 0.4 + y / H) : Math.max(0, y / H) * 0.4);
  const r0 = kind === 'pine' ? 0.28 : 0.32;
  parts.push(withAttrs(loft(trunk, r0, 0.07, 10, 7).geo, bark, sway, false));

  if (kind === 'pine') {
    const branches = 4 + Math.floor(rand() * 3);
    for (let i = 0; i < branches; i++) {
      const t = 0.45 + (i / branches) * 0.55;
      const start = trunk.getPointAt(Math.min(t, 0.98));
      const ang = rand() * Math.PI * 2;
      const len = (1.0 - t * 0.6) * (2.2 + rand() * 1.6);
      const end = start.clone().add(new THREE.Vector3(Math.cos(ang) * len, 0.2 + rand() * 0.6, Math.sin(ang) * len));
      const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, -0.25, 0));
      const br = new THREE.CatmullRomCurve3([start, mid, end]);
      parts.push(withAttrs(loft(br, 0.09, 0.03, 5, 5).geo, bark, sway, false));
      const s = 0.9 + rand() * 0.7;
      parts.push(withAttrs(pad(end.clone().add(new THREE.Vector3(0, 0.15, 0)), 1.35 * s, 0.5 * s, 1.1 * s, rand, 34, true), leafColor, sway, true));
      if (rand() > 0.4) {
        const off = new THREE.Vector3((rand() - 0.5) * 1.2, 0.3, (rand() - 0.5) * 1.2);
        parts.push(withAttrs(pad(end.clone().add(off), 0.9 * s, 0.38 * s, 0.8 * s, rand, 20, true), leafColor, sway, true));
      }
    }
    const top = trunk.getPointAt(1);
    parts.push(withAttrs(pad(top.clone().add(new THREE.Vector3(0, 0.2, 0)), 1.5, 0.6, 1.3, rand, 36, true), leafColor, sway, true));
  } else {
    const top = trunk.getPointAt(0.82);
    const crown = 2.4 + rand() * 0.9;
    for (let i = 0; i < 14; i++) {
      const u = rand() * Math.PI * 2;
      const v = Math.acos(rand() * 2 - 1);
      const r = crown * (0.45 + rand() * 0.5);
      const c = top.clone().add(new THREE.Vector3(Math.sin(v) * Math.cos(u) * r, Math.cos(v) * r * 0.75 + 0.4, Math.sin(v) * Math.sin(u) * r));
      const s = 0.9 + rand() * 0.8;
      parts.push(withAttrs(pad(c, s * 1.15, s * 0.9, s * 1.05, rand, 30, false), leafColor, sway, true));
    }
  }
  const merged = mergeGeometries(parts, false)!;
  merged.computeBoundingSphere();
  return merged;
}
