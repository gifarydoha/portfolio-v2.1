import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BloomEffect } from 'postprocessing';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

import { PainterlyEffect } from './Painterly';
import { bladeGeometry, plumeGeometry, rng, treeGeometry, TreeKind } from './geometry';
import { applyPalette, extra, U } from './palette';
import * as S from './shaders';
import { pathX, RIDE_LENGTH, state, terrainH, Tier } from './state';

const TIER = {
  high: { grass: 140000, plumes: 9000, lilies: 7000, leaves: 700, fireflies: 320, dpr: [1, 1.5] as [number, number], post: true, msaa: 4 },
  medium: { grass: 75000, plumes: 5000, lilies: 4000, leaves: 400, fireflies: 220, dpr: [1, 1.25] as [number, number], post: true, msaa: 0 },
  low: { grass: 30000, plumes: 2200, lilies: 1800, leaves: 180, fireflies: 120, dpr: [1, 1] as [number, number], post: false, msaa: 0 },
};

const PATCH = new THREE.Vector2(44, 56);

/* ───────────────────────── Camera rig ───────────────────────── */

function Rig() {
  const { camera, pointer } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const gaze = useMemo(() => new THREE.Vector2(), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);

  useFrame((s, dt) => {
    const d = Math.min(dt, 0.05);
    state.smooth = THREE.MathUtils.damp(state.smooth, state.progress, 3.2, d);
    const p = state.smooth;
    applyPalette(p);

    const z = -p * RIDE_LENGTH;
    const x = pathX(z);
    const y = terrainH(x, z) + 1.55 + Math.sin(s.clock.elapsedTime * 1.1) * 0.025;
    camera.position.set(x, y, z);

    const zl = z - 14;
    gaze.x = THREE.MathUtils.damp(gaze.x, state.pointerActive ? pointer.x : 0, 2.5, d);
    gaze.y = THREE.MathUtils.damp(gaze.y, state.pointerActive ? pointer.y : 0, 2.5, d);
    look.set(pathX(zl) * 0.6 + x * 0.4 + gaze.x * 2.2, y + 0.55 + gaze.y * 1.0, zl);
    camera.lookAt(look);

    // cursor → ground (two refinement steps against the terrain height)
    if (state.pointerActive) {
      ray.setFromCamera(pointer, camera);
      plane.constant = -terrainH(x, z - 6);
      if (ray.ray.intersectPlane(plane, hit)) {
        plane.constant = -terrainH(hit.x, hit.z);
        ray.ray.intersectPlane(plane, hit);
        U.uMouse.value.lerp(hit, 0.35);
      }
    } else {
      U.uMouse.value.set(0, 0, -9999);
    }

    state.gust = THREE.MathUtils.damp(state.gust, 0, 1.6, d);
    U.uGust.value = state.gust;
    U.uTime.value = s.clock.elapsedTime;
  }, -1);
  return null;
}

/* ───────────────────────── Sky ───────────────────────── */

function Sky() {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ uniforms: U, vertexShader: S.skyVert, fragmentShader: S.skyFrag, side: THREE.BackSide, depthWrite: false }),
    [],
  );
  useFrame(({ camera }) => ref.current?.position.copy(camera.position));
  return (
    <mesh ref={ref} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[500, 48, 24]} />
    </mesh>
  );
}

/* ───────────────────────── Ground ───────────────────────── */

function Ground() {
  const ref = useRef<THREE.Mesh>(null);
  const uCam = useMemo(() => ({ value: new THREE.Vector3() }), []);
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ uniforms: { ...U, uCam }, vertexShader: S.groundVert, fragmentShader: S.groundFrag }),
    [uCam],
  );
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(260, 300, 130, 150);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  useFrame(({ camera }) => {
    if (!ref.current) return;
    // snap to the grid spacing so vertices don't swim
    const step = 2;
    ref.current.position.set(Math.round(camera.position.x / step) * step, 0, Math.round((camera.position.z - 120) / step) * step);
    uCam.value.copy(camera.position);
  });
  return <mesh ref={ref} geometry={geo} material={mat} frustumCulled={false} />;
}

/* ───────────────────────── Grass + plumes ───────────────────────── */

function Field({ count, plume }: { count: number; plume: boolean }) {
  const uCam = useMemo(() => ({ value: new THREE.Vector3() }), []);
  const geo = useMemo(() => {
    const g = plume ? plumeGeometry(10) : bladeGeometry(5);
    const r = rng(plume ? 7 : 3);
    const off = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      off[i * 4] = r() * PATCH.x;
      off[i * 4 + 1] = r() * PATCH.y;
      off[i * 4 + 2] = r();
      off[i * 4 + 3] = r();
    }
    g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(off, 4));
    g.instanceCount = count;
    return g;
  }, [count, plume]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...U, uCam, uPatch: { value: PATCH }, uPlumeMode: { value: plume ? 1 : 0 } },
        vertexShader: S.grassVert,
        fragmentShader: S.grassFrag,
        side: THREE.DoubleSide,
      }),
    [uCam, plume],
  );
  useFrame(({ camera }) => uCam.value.copy(camera.position));
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}

/* ───────────────────────── Ridges ───────────────────────── */

function Ridge({ dist, height, seed, depth, canopy, follow, peaks = false }: { dist: number; height: number; seed: number; depth: number; canopy: number; follow: number; peaks?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const r = rng(seed);
    const W = dist * 4.5;
    const N = 420;
    const pos: number[] = [];
    const top: number[] = [];
    const idx: number[] = [];
    const ph = [r() * 100, r() * 100, r() * 100, r() * 100];
    const hash = (n: number) => {
      const x = Math.sin(n * 127.1 + ph[0]) * 43758.5453;
      return x - Math.floor(x);
    };
    const noise = (x: number) => {
      const i = Math.floor(x);
      const f = x - i;
      const u = f * f * (3 - 2 * f);
      return hash(i) * (1 - u) + hash(i + 1) * u;
    };
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = (u - 0.5) * W;
      const k = x / dist;
      // layered noise; far layers get sharp ridged peaks, near layers soft rolling hills
      let y = 0;
      let amp = 0.55;
      let freq = 1.6;
      for (let o = 0; o < 5; o++) {
        let n = noise(k * freq + o * 13.7);
        if (peaks) n = 1 - Math.abs(n * 2 - 1);
        y += n * amp;
        amp *= 0.5;
        freq *= 2.15;
      }
      y = Math.max(y - 0.25, 0.04) * height;
      // forest canopy silhouette along the ridge line
      y += canopy * (noise(k * 70) * 0.6 + noise(k * 190) * 0.4) * height * 0.09;
      pos.push(x, y, 0, x, -height * 0.6, 0);
      top.push(y, y);
    }
    for (let i = 0; i < N; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aTop', new THREE.Float32BufferAttribute(top, 1));
    g.setIndex(idx);
    return g;
  }, [dist, height, seed, canopy, peaks]);
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ uniforms: { ...U, uDepth: { value: depth } }, vertexShader: S.hillVert, fragmentShader: S.hillFrag, depthWrite: true, side: THREE.DoubleSide }),
    [depth],
  );
  useFrame(({ camera }) => {
    if (!ref.current) return;
    ref.current.position.set(camera.position.x * follow, -2, camera.position.z - dist);
  });
  return <mesh ref={ref} geometry={geo} material={mat} frustumCulled={false} renderOrder={-5} />;
}

/* ───────────────────────── Trees ───────────────────────── */

type Placement = { x: number; z: number; s: number; ry: number };

const ZONE = (p: number) => -p * RIDE_LENGTH;

function placeTrees(seed: number, zFrom: number, zTo: number, count: number, minD: number, maxD: number): Placement[] {
  const r = rng(seed);
  const out: Placement[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 40) {
    const z = THREE.MathUtils.lerp(zFrom, zTo, r());
    const side = r() > 0.5 ? 1 : -1;
    const d = THREE.MathUtils.lerp(minD, maxD, Math.pow(r(), 0.8));
    const x = pathX(z) + side * d;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 6)) continue;
    out.push({ x, z, s: 0.8 + r() * 0.6, ry: r() * Math.PI * 2 });
  }
  return out;
}

function TreeSet({ kind, color, seeds, placements }: { kind: TreeKind; color: string; seeds: number[]; placements: Placement[] }) {
  const geos = useMemo(() => seeds.map((s) => treeGeometry(kind, s, new THREE.Color(color))), [kind, color, seeds]);
  const mat = useMemo(() => new THREE.ShaderMaterial({ uniforms: U, vertexShader: S.treeVert, fragmentShader: S.treeFrag, side: THREE.DoubleSide }), []);
  const groups = useMemo(() => {
    const g: Placement[][] = seeds.map(() => []);
    placements.forEach((p, i) => g[i % seeds.length].push(p));
    return g;
  }, [placements, seeds]);
  return (
    <>
      {geos.map((geo, i) => (
        <Instances key={i} geo={geo} mat={mat} items={groups[i]} />
      ))}
    </>
  );
}

function Instances({ geo, mat, items }: { geo: THREE.BufferGeometry; mat: THREE.Material; items: Placement[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    items.forEach((it, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), it.ry);
      m.compose(new THREE.Vector3(it.x, terrainH(it.x, it.z) - 0.1, it.z), q, new THREE.Vector3(it.s, it.s, it.s));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [items]);
  if (!items.length) return null;
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} />;
}

function Forest() {
  const L = RIDE_LENGTH;
  const sets = useMemo(
    () => ({
      // golden hour: ginkgo gold among dark pines
      ginkgo: placeTrees(11, -6, ZONE(0.3), 16, 10, 34),
      pinesA: placeTrees(12, -6, ZONE(0.3), 9, 11, 40),
      // dusk: maples over the lily fields
      maple: placeTrees(21, ZONE(0.28), ZONE(0.55), 9, 10, 36),
      pinesB: placeTrees(22, ZONE(0.28), ZONE(0.6), 10, 9, 40),
      // night + dawn: pines, a few white-blossom trees at dawn
      pinesC: placeTrees(31, ZONE(0.55), -L - 70, 26, 8, 44),
      blossom: placeTrees(41, ZONE(0.85), -L - 70, 8, 9, 30),
    }),
    [L],
  );
  return (
    <>
      <TreeSet kind="broad" color="#e8a21c" seeds={[101, 102, 103]} placements={sets.ginkgo} />
      <TreeSet kind="pine" color="#253018" seeds={[201, 202, 203]} placements={sets.pinesA} />
      <TreeSet kind="broad" color="#a8201c" seeds={[301, 302]} placements={sets.maple} />
      <TreeSet kind="pine" color="#253018" seeds={[204, 205]} placements={sets.pinesB} />
      <TreeSet kind="pine" color="#24301a" seeds={[206, 207, 208]} placements={sets.pinesC} />
      <TreeSet kind="broad" color="#efe6e4" seeds={[401, 402]} placements={sets.blossom} />
    </>
  );
}

/* ───────────────────────── Spider lilies (dusk zone) ───────────────────────── */

function Lilies({ count }: { count: number }) {
  const geo = useMemo(() => {
    const plane = new THREE.PlaneGeometry(1, 1);
    const plane2 = plane.clone().rotateY(Math.PI / 2);
    const g = new THREE.InstancedBufferGeometry();
    const p = new Float32Array([...plane.attributes.position.array, ...plane2.attributes.position.array]);
    const uv = new Float32Array([...plane.attributes.uv.array, ...plane2.attributes.uv.array]);
    const i0 = Array.from(plane.index!.array);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex([...i0, ...i0.map((i) => i + 4)]);
    const r = rng(9);
    const a = new Float32Array(count * 3);
    const z0 = ZONE(0.24), z1 = ZONE(0.56);
    let n = 0;
    while (n < count) {
      const z = THREE.MathUtils.lerp(z0, z1, r());
      const off = (r() - 0.5) * 50;
      const x = pathX(z) + off;
      if (Math.abs(off) < 3.2) continue;
      // drifts of flowers rather than an even carpet
      const drift = Math.sin(x * 0.18) * Math.cos(z * 0.13) + Math.sin(z * 0.05 + x * 0.07);
      if (drift < -0.2 && r() > 0.15) continue;
      a[n * 3] = x;
      a[n * 3 + 1] = z;
      a[n * 3 + 2] = r();
      n++;
    }
    g.setAttribute('aPos', new THREE.InstancedBufferAttribute(a, 3));
    g.instanceCount = count;
    return g;
  }, [count]);
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ uniforms: U, vertexShader: S.lilyVert, fragmentShader: S.lilyFrag, side: THREE.DoubleSide }),
    [],
  );
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}

/* ───────────────────────── Leaves + fireflies ───────────────────────── */

function Leaves({ count }: { count: number }) {
  const uCam = useMemo(() => ({ value: new THREE.Vector3() }), []);
  const geo = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute('position', base.attributes.position);
    g.setAttribute('uv', base.attributes.uv);
    const r = rng(5);
    const s = new Float32Array(count * 4);
    for (let i = 0; i < s.length; i++) s[i] = r();
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(s, 4));
    g.instanceCount = count;
    return g;
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...U, uCam },
        vertexShader: S.leafVert,
        fragmentShader: S.leafFrag,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
      }),
    [uCam],
  );
  useFrame(({ camera }) => uCam.value.copy(camera.position));
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}

function Fireflies({ count }: { count: number }) {
  const uCam = useMemo(() => ({ value: new THREE.Vector3() }), []);
  const dpr = useThree((s) => s.viewport.dpr);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const r = rng(17);
    const s = new Float32Array(count * 4);
    for (let i = 0; i < s.length; i++) s[i] = r();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(s, 4));
    return g;
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...U, uCam, uPixelRatio: { value: dpr } },
        vertexShader: S.fireflyVert,
        fragmentShader: S.fireflyFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uCam, dpr],
  );
  useFrame(({ camera }) => uCam.value.copy(camera.position));
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* ───────────────────────── Post ───────────────────────── */

const PAINT = (() => {
  if (typeof window === 'undefined') return true;
  return new URLSearchParams(window.location.search).get('paint') !== '0';
})();

function Post({ msaa }: { msaa: number }) {
  const bloom = useRef<BloomEffect>(null);
  const paint = useMemo(() => new PainterlyEffect({ radius: 3, strength: 1 }), []);
  useFrame(() => {
    if (bloom.current) bloom.current.intensity = extra.bloom;
  });
  return (
    <EffectComposer multisampling={msaa}>
      {PAINT ? <primitive object={paint} /> : <></>}
      <Bloom ref={bloom} mipmapBlur luminanceThreshold={0.62} luminanceSmoothing={0.25} intensity={0.9} radius={0.75} />
      <Vignette eskil={false} offset={0.22} darkness={0.62} />
      <Noise opacity={0.045} premultiply />
    </EffectComposer>
  );
}

/* ───────────────────────── Root ───────────────────────── */

export default function World({ tier }: { tier: Tier }) {
  const t = TIER[tier];
  return (
    <Canvas
      flat
      dpr={t.dpr}
      gl={{ antialias: !t.post, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 42, near: 0.1, far: 1200, position: [0, 2, 0] }}
      onCreated={({ gl }) => gl.setClearColor('#000000')}
    >
      <Rig />
      <Sky />
      <Ridge dist={430} height={80} seed={4} depth={1} canopy={0} follow={0.98} peaks />
      <Ridge dist={280} height={30} seed={3} depth={0.72} canopy={0.5} follow={0.92} peaks />
      <Ridge dist={170} height={14} seed={2} depth={0.45} canopy={1} follow={0.8} />
      <Ridge dist={110} height={6} seed={11} depth={0.22} canopy={1.3} follow={0.6} />
      <Ground />
      <Forest />
      <Field count={t.grass} plume={false} />
      <Field count={t.plumes} plume />
      <Lilies count={t.lilies} />
      <Leaves count={t.leaves} />
      <Fireflies count={t.fireflies} />
      {t.post && <Post msaa={t.msaa} />}
    </Canvas>
  );
}
