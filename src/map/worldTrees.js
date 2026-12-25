// worldTrees.js — instanced low-poly tree forest (M23 / 203h)
import * as THREE from 'three';
import { islandHeight, ISLAND_BOUNDS, fbm } from './worldIsland.js';
import { getWorldTex } from './worldTextures.js';
import { WORLD_SCALE as K, ZONE_CENTERS, RIVER_PATH, LAVA_PATH, polyDist, roadDist, nearestNodeDist, nearestLandmarkDist } from './worldLayout.js';

const hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
const ziOf = (x, z) => {
  let best = Infinity, out = 0;
  ZONE_CENTERS.forEach((c, i) => { const d = (x - c[0]) ** 2 + (z - c[1]) ** 2; if (d < best) { best = d; out = i; } });
  return out;
};

// per-zone canopy base colour: ashfield dead grey-brown, thornwood green, crypt dark
const ZONE_CANOPY = [0x6b5f55, 0x3f5a35, 0x2b3a2b, 0x4a5a38, 0x3a3a45];
const RIDGE_CANOPY = 0x4a5a40;
const TRUNK = 0x5a3f2a;
const DENSITY = [0.3, 0.85, 0.4, 0.15, 0.1];
const TS = 0.62; // 나무 크기 배율(복셀을 더 작고 정교하게)

export function buildWorldTrees(disposables = []) {
  const group = new THREE.Group();
  group.name = 'worldTrees';

  const step = 0.42;
  const trees = [];
  for (let x = ISLAND_BOUNDS.minX; x <= ISLAND_BOUNDS.maxX; x += step) {
    for (let z = ISLAND_BOUNDS.minZ; z <= ISLAND_BOUNDS.maxZ; z += step) {
      const jx = x + (hash(x, z) - 0.5) * 0.4;
      const jz = z + (hash(z, x) - 0.5) * 0.4;
      const h = islandHeight(jx, jz);
      if (h === null || h < 0) continue;
      if (nearestNodeDist(jx, jz) < 1.4) continue;
      if (nearestLandmarkDist(jx, jz) < 2.3) continue;
      if (roadDist(jx, jz) < 0.9) continue;
      if (polyDist(jx, jz, RIVER_PATH) < 1.0 || polyDist(jx, jz, LAVA_PATH) < 1.0) continue;
      const zi = ziOf(jx, jz);
      // 숲 덩어리: 노이즈가 높은 곳에만 빽빽, 낮은 곳은 빈터
      const patch = fbm((jx / K) * 0.3 + 20, (jz / K) * 0.3 - 5);
      const density = DENSITY[zi] * Math.max(0, Math.min(1, (patch - 0.35) / 0.25));
      const ridge = jz < -6.2 * K && h >= 0.4;
      if (hash(jx * 1.3, jz * 0.7) < (ridge ? Math.max(density, 0.35) : density)) {
        trees.push({ x: jx, z: jz, h, ridge, zi, sc: (0.55 + hash(jx * 5.1, jz * 3.3) * 0.75) * TS });
      }
    }
  }

  const n = trees.length;
  const trunkGeo = new THREE.BoxGeometry(0.18, 0.6, 0.18);
  const cap1Geo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
  const cap2Geo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
  const cap3Geo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
  const mat = () => new THREE.MeshStandardMaterial({ flatShading: true });
  const leafMat = () => {
    const m = mat();
    const t = getWorldTex('grass');
    if (t) m.map = t; // 인스턴스 색(×1.4 보정)과 곱해져 잎 질감이 된다
    return m;
  };
  const trunkMat = mat(), c1Mat = leafMat(), c2Mat = leafMat(), c3Mat = leafMat();
  const LEAF_BOOST = getWorldTex('grass') ? 1.4 : 1;

  const trunk = new THREE.InstancedMesh(trunkGeo, trunkMat, n);
  const cap1 = new THREE.InstancedMesh(cap1Geo, c1Mat, n);
  const cap2 = new THREE.InstancedMesh(cap2Geo, c2Mat, n);
  const cap3 = new THREE.InstancedMesh(cap3Geo, c3Mat, n);
  trunk.name = 'treeTrunks';
  cap1.name = 'treeCanopy1';
  cap2.name = 'treeCanopy2';
  cap3.name = 'treeCanopy3';

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3(1, 1, 1);
  const p = new THREE.Vector3();
  const col = new THREE.Color();
  for (let i = 0; i < n; i += 1) {
    const { x, z, h, ridge, zi, sc } = trees[i];
    const jitter = hash(x * 3.1, z * 2.7);
    const place = (mesh, dy, scl, color) => {
      p.set(x, h + dy * sc, z);
      s.set(sc * scl, sc * scl, sc * scl);
      m.compose(p, q, s);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, color);
    };
    const base = ridge ? RIDGE_CANOPY : ZONE_CANOPY[zi];
    const shade = 0.85 + hash(x * 1.7, z * 4.3) * 0.3;
    place(trunk, 0.3, 1, col.set(TRUNK).multiplyScalar(0.85 + jitter * 0.3));
    place(cap1, 0.95, 1, col.set(base).multiplyScalar(shade * 0.85 * LEAF_BOOST));
    place(cap2, 1.55, 1, col.set(base).multiplyScalar(shade * LEAF_BOOST));
    place(cap3, 1.975, 1, col.set(base).multiplyScalar(shade * 1.12 * LEAF_BOOST));
  }

  trunk.instanceMatrix.needsUpdate = true;
  cap1.instanceMatrix.needsUpdate = true;
  cap2.instanceMatrix.needsUpdate = true;
  cap3.instanceMatrix.needsUpdate = true;
  [trunk, cap1, cap2, cap3].forEach((msh) => { if (msh.instanceColor) msh.instanceColor.needsUpdate = true; });

  group.add(trunk, cap1, cap2, cap3);
  disposables.push(trunkGeo, cap1Geo, cap2Geo, cap3Geo, trunkMat, c1Mat, c2Mat, c3Mat, trunk, cap1, cap2, cap3);
  return group;
}

export default buildWorldTrees;
