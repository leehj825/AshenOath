// worldTrees.js — instanced low-poly tree forest (M23 / 203h)
import * as THREE from 'three';
import { islandHeight, ISLAND_BOUNDS } from './worldIsland.js';

const ZONE_X0 = -9.6;
const ZONE_DX = 4.8;
const ZONES = 5;
const zoneX = (zi) => ZONE_X0 + zi * ZONE_DX;
const ziOf = (x) => Math.max(0, Math.min(ZONES - 1, Math.round((x - ZONE_X0) / ZONE_DX)));
const hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

// per-zone canopy base colour: ashfield dead grey-brown, thornwood green, crypt dark
const ZONE_CANOPY = [0x6b5f55, 0x3f5a35, 0x2b3a2b, 0x3f5a35, 0x3f5a35];
const RIDGE_CANOPY = 0x4a5a40;
const TRUNK = 0x5a3f2a;
const DENSITY = [0.15, 0.70, 0.25, 0, 0];

export function buildWorldTrees(disposables = []) {
  const group = new THREE.Group();
  group.name = 'worldTrees';

  const step = 0.6;
  const trees = [];
  for (let x = ISLAND_BOUNDS.minX; x <= ISLAND_BOUNDS.maxX; x += step) {
    for (let z = ISLAND_BOUNDS.minZ; z <= ISLAND_BOUNDS.maxZ; z += step) {
      const h = islandHeight(x, z);
      if (h === null || h < 0) continue;
      const zi = ziOf(x);
      const zx = zoneX(zi);
      if (Math.abs(x - zx) < 1.2) continue;                              // node column
      if (Math.abs(x - (zx + 1.6)) < 1.3 && Math.abs(z + 1.6) < 1.3) continue; // landmark
      let density = DENSITY[zi];
      let ridge = false;
      const zc = Math.floor((z - ISLAND_BOUNDS.minZ) / step);
      if (z < -4.5 && zc <= 3) { density = 0.55; ridge = true; }        // back ridge line
      if (hash(x, z) < density) trees.push({ x, z, h, ridge });
    }
  }

  const n = trees.length;
  const trunkGeo = new THREE.BoxGeometry(0.18, 0.6, 0.18);
  const cap1Geo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
  const cap2Geo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
  const cap3Geo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
  const mat = () => new THREE.MeshStandardMaterial({ flatShading: true });
  const trunkMat = mat(), c1Mat = mat(), c2Mat = mat(), c3Mat = mat();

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
    const { x, z, h, ridge } = trees[i];
    const jitter = hash(x * 3.1, z * 2.7);
    p.set(x + (jitter - 0.5) * 0.15, 0, z);

    // trunk base at island height, centred at h + 0.3
    p.y = h + 0.3;
    m.compose(p, q, s);
    trunk.setMatrixAt(i, m);
    col.set(TRUNK).multiplyScalar(0.85 + jitter * 0.3);
    trunk.setColorAt(i, col);

    const base = ridge ? RIDGE_CANOPY : ZONE_CANOPY[ziOf(x)];
    const shade = 0.85 + hash(x * 1.7, z * 4.3) * 0.3;
    // bottom canopy on top of trunk
    p.y = h + 0.95;
    m.compose(p, q, s);
    cap1.setMatrixAt(i, m);
    col.set(base).multiplyScalar(shade * 0.85);
    cap1.setColorAt(i, col);
    // middle canopy
    p.y = h + 1.55;
    m.compose(p, q, s);
    cap2.setMatrixAt(i, m);
    col.set(base).multiplyScalar(shade);
    cap2.setColorAt(i, col);
    // top canopy
    p.y = h + 1.975;
    m.compose(p, q, s);
    cap3.setMatrixAt(i, m);
    col.set(base).multiplyScalar(shade * 1.12);
    cap3.setColorAt(i, col);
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
