// worldIsland.js — pure deterministic height field + voxel island renderer (M23 / 203b)
import * as THREE from 'three';
import { NODE_POSITIONS, zoneCenter, nodePosition, NODE_FLAT_R } from './worldLayout.js';

export const ISLAND_BOUNDS = { minX: -15, maxX: 15, minZ: -8, maxZ: 5.5 };

const FALL = 1.5; // node-edge falloff window

const smoothstep = (e0, e1, x) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// superellipse land test with coast wobble; centred z = -1.25
function inLand(x, z) {
  const ax = Math.abs(x) / 15;
  const az = Math.abs(z + 1.25) / 7;
  const metric = Math.pow(ax, 5) + Math.pow(az, 5);
  const wobble = 0.06 * Math.sin(0.35 * x) + 0.05 * Math.cos(0.5 * z + 1.0);
  if (metric <= 1 + wobble) return true;
  // explicit strips that the superellipse alone under-covers
  if (z <= -5.5 && Math.abs(x) <= 12.5) return true; // back mountain strip
  if (Math.abs(Math.abs(x) - 13.5) <= 1.0 && z >= -4 && z <= 2) return true; // side strips
  return false;
}

// distance in the xz plane to the nearest of the 15 node positions
function nearestNodeDist(x, z) {
  let best = Infinity;
  for (let zi = 0; zi < NODE_POSITIONS.length; zi++) {
    for (let ni = 0; ni < NODE_POSITIONS[zi].length; ni++) {
      const p = nodePosition(zi, ni);
      const dx = x - p[0];
      const dz = z - p[1];
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d < best) best = d;
    }
  }
  return best;
}

function islandHeight(x, z) {
  if (!inLand(x, z)) return null;
  const d = nearestNodeDist(x, z);

  // flat node pad: exactly 0 within NODE_FLAT_R of any node position
  if (d <= NODE_FLAT_R) return 0;

  // terrain shape
  const ax = Math.abs(x) / 15;
  const az = Math.abs(z + 1.25) / 7;
  const coast = Math.pow(ax, 5) + Math.pow(az, 5);
  let h = 0;
  h -= 0.2 * smoothstep(0.85, 1.05, coast);                          // beach dip at the coast
  h += 0.30 * smoothstep(-6.5, -4.5, z) * (1 - smoothstep(-4.5, -3, z)); // back ridge
  h += 0.12 * Math.sin(0.35 * x + 1.3) * Math.cos(0.3 * z);              // rolling hills
  h += 0.15 * smoothstep(11.5, 13.5, Math.abs(x)) * (1 - smoothstep(2, 4, Math.abs(z))); // side strips

  // node-edge falloff keeps neighbour steps small away from the flat pads
  const fall = smoothstep(0, FALL, d - NODE_FLAT_R);
  h *= fall;

  const q = Math.round(h * 10) / 10;
  return Math.max(-0.2, Math.min(0.7, q));
}

export { islandHeight };

const ZONE_COLORS = [0x6b5f55, 0x3f5a35, 0x4a5560, 0x7a4a3a, 0x3a2f45];
const BACK = new THREE.Color(0x6a7280);
const SAND = new THREE.Color(0xc2b280);
const BODY = new THREE.Color(0x4a3b30);

function speck(cx, cz) {
  const n = (Math.floor(cx * 100) * 7 + Math.floor(cz * 100) * 13) % 11;
  return 0.88 + (Math.abs(n) / 10) * 0.02;
}

export function buildWorldIsland(disposables) {
  const terrain = new THREE.Group();
  terrain.name = 'worldTerrain';
  const root = new THREE.Group();
  root.name = 'worldIsland';

  const step = 0.5;
  const cells = [];
  for (let cx = ISLAND_BOUNDS.minX + step / 2; cx <= ISLAND_BOUNDS.maxX; cx += step) {
    for (let cz = ISLAND_BOUNDS.minZ + step / 2; cz <= ISLAND_BOUNDS.maxZ; cz += step) {
      const h = islandHeight(cx, cz);
      if (h === null) continue;
      cells.push({ x: cx, z: cz, h });
    }
  }

  const zi = (x, z) => {
    let best = Infinity, out = 0;
    for (let i = 0; i < ZONE_COLORS.length; i++) {
      const c = zoneCenter(i);
      const dx = x - c[0];
      const dz = z - c[1];
      const d = dx * dx + dz * dz;
      if (d < best) { best = d; out = i; }
    }
    return out;
  };
  const zoneCol = (x, z, h) => {
    let c = new THREE.Color(ZONE_COLORS[zi(x, z)]);
    if (h < 0) c = c.clone().lerp(SAND, 0.6);
    else if (z < -4.5) c = c.clone().lerp(BACK, 0.5);
    return c;
  };

  const topGeo = new THREE.BoxGeometry(0.5, 0.15, 0.5);
  const bodyGeo = new THREE.BoxGeometry(0.5, 1, 0.5);
  const top = new THREE.InstancedMesh(topGeo, new THREE.MeshStandardMaterial({ flatShading: true }), cells.length);
  const body = new THREE.InstancedMesh(bodyGeo, new THREE.MeshStandardMaterial({ flatShading: true }), cells.length);
  top.name = 'islandTop';
  body.name = 'islandBody';

  const m = new THREE.Matrix4();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  const col = new THREE.Color();
  for (let i = 0; i < cells.length; i++) {
    const { x, z, h } = cells[i];
    p.set(x, h, z); s.set(1, 1, 1); m.compose(p, new THREE.Quaternion(), s);
    top.setMatrixAt(i, m);
    col.copy(zoneCol(x, z, h)).multiplyScalar(speck(x, z));
    top.setColorAt(i, col);

    const bh = Math.max(0.1, h - 0.15 + 0.9);
    p.set(x, -0.9 + bh / 2, z); s.set(1, bh, 1); m.compose(p, new THREE.Quaternion(), s);
    body.setMatrixAt(i, m);
    col.copy(BODY).multiplyScalar(0.55 + (h + 0.2) * 0.4);
    body.setColorAt(i, col);
  }

  top.instanceMatrix.needsUpdate = true;
  body.instanceMatrix.needsUpdate = true;
  if (top.instanceColor) top.instanceColor.needsUpdate = true;
  if (body.instanceColor) body.instanceColor.needsUpdate = true;

  root.add(body, top);
  terrain.add(root);
  disposables.push(top, body, topGeo, bodyGeo);
  return terrain;
}
