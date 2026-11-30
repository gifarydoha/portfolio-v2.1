/**
 * Bake the deterministic tree presets to a single binary glTF.
 * Run from lab: node --experimental-strip-types scripts/bake-trees.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { treeGeometry } from '../src/world/geometry.ts';

// GLTFExporter expects the browser FileReader API for its final Blob conversion.
globalThis.FileReader ??= class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.();
    }, (error) => this.onerror?.(error));
  }
};

const presets = [
  ['ginkgo', '#e8a21c', [101, 102, 103]],
  ['pine', '#253018', [201, 202, 203, 204, 205, 206, 207, 208]],
  ['maple', '#a8201c', [301, 302]],
  ['sakura', '#f3cbd0', [401, 402]],
];

const forest = new THREE.Group();
for (const [species, color, seeds] of presets) {
  for (const seed of seeds) {
    const geometry = treeGeometry(species, seed, new THREE.Color(color));
    // Geometry attributes (including custom wind weights and per-card data) are
    // preserved in the GLB and rebound to the shader names by TreeSet at load.
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
    mesh.name = `${species}-${seed}`;
    forest.add(mesh);
  }
}

const exporter = new GLTFExporter();
const glb = await exporter.parseAsync(forest, { binary: true });
const output = new URL('../public/world/trees-m2.glb', import.meta.url);
await mkdir(new URL('../public/world/', import.meta.url), { recursive: true });
await writeFile(output, Buffer.from(glb));
console.log(`Baked ${forest.children.length} deterministic trees to ${output.pathname} (${(glb.byteLength / 1024 / 1024).toFixed(2)} MiB)`);
