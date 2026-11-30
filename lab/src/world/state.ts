import * as THREE from 'three';

/**
 * Mutable, render-loop state shared between the DOM and the WebGL world.
 * Kept outside React so scrolling and mouse movement never cause re-renders.
 */
export const state = {
  /** raw scroll progress 0..1 (from Lenis) */
  progress: 0,
  /** damped progress the world actually uses */
  smooth: 0,
  /** pointer in NDC (-1..1) */
  mouse: new THREE.Vector2(0, 0),
  /** pointer projected onto the ground, far away when not over the canvas */
  mouseWorld: new THREE.Vector3(0, 0, -9999),
  /** wind gust impulse set by a click, decays every frame */
  gust: 0,
  pointerActive: false,
};

/** Length of the ride along -Z, in world units. */
export const RIDE_LENGTH = 150;

/** Same functions as the GLSL in shaders.ts — keep them in sync. */
export function pathX(z: number) {
  return Math.sin(z * 0.035) * 6 + Math.sin(z * 0.011 + 1.3) * 10;
}

export function terrainH(x: number, z: number) {
  const d = Math.abs(x - pathX(z));
  let h =
    Math.sin(x * 0.06) * Math.cos(z * 0.045) * 1.4 +
    Math.sin(x * 0.14 + z * 0.09) * 0.5 +
    Math.sin(z * 0.021) * 1.2;
  const s = Math.min(Math.max((d - 1.5) / (14 - 1.5), 0), 1);
  h *= s * s * (3 - 2 * s) * 0.85 + 0.15;
  return h;
}

export type Tier = 'high' | 'medium' | 'low';

export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'medium';
  const params = new URLSearchParams(window.location.search);
  const forced = params.get('tier');
  if (forced === 'high' || forced === 'medium' || forced === 'low') return forced;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  if (coarse) return mem >= 6 && cores >= 8 ? 'medium' : 'low';
  if (cores >= 8 && mem >= 8) return 'high';
  return 'medium';
}
