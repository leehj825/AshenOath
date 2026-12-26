// 5권역 디오라마 소품 (권역별 테마 클러스터 배치, 결정론적 PRNG)
import * as THREE from 'three';
import { ZONES } from '../entities/zones.js';
import { WORLD_SCALE as K, zoneCenter, RIVER_PATH, LAVA_PATH, polyDist, roadDist, nearestNodeDist, nearestLandmarkDist } from './worldLayout.js';
import { islandHeight } from './worldIsland.js';
import { texMat } from './worldTextures.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function blocked(x, z) {
  return nearestNodeDist(x, z) < 1.3 || nearestLandmarkDist(x, z) < 2.0 || roadDist(x, z) < 0.7
    || polyDist(x, z, RIVER_PATH) < 0.9 || polyDist(x, z, LAVA_PATH) < 0.9;
}

const GEO = {
  box: new THREE.BoxGeometry(0.4, 0.5, 0.4),
  cone: new THREE.ConeGeometry(0.25, 0.9, 4),
  cyl: new THREE.CylinderGeometry(0.16, 0.22, 0.7, 6),
  ico: new THREE.IcosahedronGeometry(0.35, 0),
  sphere: new THREE.SphereGeometry(0.25, 6, 5),
};

// 권역 테마: 꽃·덤불 / 소나무·그루터기 / 기둥·잔해 / 마른나무·뼈 / 검은 바위
const THEMES = {
  ashfield: { em: 0, entries: [
    { geo: 'sphere', cols: [0xe8a0b0, 0xd8d060, 0xc06080], sc: [0.35, 0.6], dy: 0.12, tex: 'grass' },
    { geo: 'ico', cols: [0x6b7a4a, 0x5a6a40, 0x7a8a55], sc: [0.5, 0.8], dy: 0.25, tex: 'grass' },
    { geo: 'cone', cols: [0x9a8a70, 0x8a7a60], sc: [0.5, 0.7], dy: 0.3, tex: 'stone' },
  ] },
  thornwood: { em: 0.25, entries: [
    { geo: 'cone', cols: [0x2f4a2a, 0x3a5a30, 0x243820], sc: [0.9, 1.4], dy: 0.45, tex: 'grass' },
    { geo: 'cyl', cols: [0x5a3f2a, 0x4a3320], sc: [0.7, 1.0], dy: 0.3, tex: 'wall' },
    { geo: 'box', cols: [0x5a4a35, 0x4a3a28], sc: [0.6, 0.9], dy: 0.2, tex: 'stone' },
  ] },
  crypt: { em: 0.2, entries: [
    { geo: 'cyl', cols: [0x5a6570, 0x4a5560, 0x6a7a85], sc: [0.9, 1.5], dy: 0.35, tex: 'stone' },
    { geo: 'box', cols: [0x4a5560, 0x5a6570, 0x3a4550], sc: [0.5, 0.9], dy: 0.2, tex: 'stone' },
    { geo: 'ico', cols: [0x6a7a85, 0x8a9aa5], sc: [0.4, 0.7], dy: 0.2, tex: 'stone', glow: true },
  ] },
  fortress: { em: 0.5, entries: [
    { geo: 'cone', cols: [0x4a3a2a, 0x5a4a35, 0x3a2f22], sc: [1.1, 1.6], dy: 0.5, tex: 'wall' },
    { geo: 'cyl', cols: [0xd8d0c0, 0xc8c0b0], sc: [0.5, 0.8], dy: 0.15, tex: 'wall' },
    { geo: 'ico', cols: [0x9a3a2a, 0xb0603a], sc: [0.4, 0.7], dy: 0.2, tex: 'stone', glow: true },
  ] },
  throne: { em: 0.6, entries: [
    { geo: 'ico', cols: [0x2a2535, 0x3a3448, 0x1f1c28], sc: [0.8, 1.6], dy: 0.3, tex: 'stone' },
    { geo: 'cone', cols: [0x3a2f45, 0x4a3a55], sc: [0.9, 1.4], dy: 0.45, tex: 'stone' },
    { geo: 'box', cols: [0x7a2a2a, 0x9a4a3a], sc: [0.5, 0.9], dy: 0.2, tex: 'wall', glow: true },
  ] },
};

function placeZone(root, zi, disposables) {
  const zone = ZONES[zi];
  const rng = mulberry32(0x5e8 + zi * 0x9e37);
  const theme = THEMES[zone.id];
  const grp = new THREE.Group();
  grp.name = 'props-' + zone.id;
  const [cx, cz] = zoneCenter(zi);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  const ok = (x, z) => { const h = islandHeight(x, z); return h !== null && h >= -0.05 && !blocked(x, z) ? h : null; };

  for (let c = 0; c < 12; c += 1) {
    let cc = null;
    for (let t = 0; t < 40 && !cc; t += 1) {
      const ang = rng() * Math.PI * 2, rad = (1.2 + rng() * 4.2) * K;
      const x = cx + Math.cos(ang) * rad, z = cz + Math.sin(ang) * rad * 0.8;
      const h = ok(x, z);
      if (h !== null) cc = { x, z, h };
    }
    if (!cc) continue;
    const byEntry = new Map();
    const members = 6 + Math.floor(rng() * 3);
    for (let i = 0; i < members; i += 1) {
      for (let t = 0; t < 6; t += 1) {
        const a = rng() * Math.PI * 2, r = rng() * 0.9 * K;
        const x = cc.x + Math.cos(a) * r, z = cc.z + Math.sin(a) * r;
        const h = ok(x, z);
        if (h === null) continue;
        const entry = theme.entries[Math.floor(rng() * theme.entries.length)];
        if (!byEntry.has(entry)) byEntry.set(entry, []);
        byEntry.get(entry).push({ x, z, h, entry });
        break;
      }
    }
    for (const list of byEntry.values()) {
      const entry = list[0].entry;
      const mat = entry.glow
        ? new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, emissive: entry.cols[0], emissiveIntensity: theme.em })
        : texMat(0xffffff, entry.tex || 'stone');
      const inst = new THREE.InstancedMesh(GEO[entry.geo], mat, list.length);
      list.forEach((it, idx) => {
        const sc = entry.sc[0] + rng() * (entry.sc[1] - entry.sc[0]);
        e.set(0, rng() * Math.PI, 0); q.setFromEuler(e);
        p.set(it.x, it.h + entry.dy * sc, it.z); s.setScalar(sc);
        m.compose(p, q, s); inst.setMatrixAt(idx, m);
        col.set(entry.cols[Math.floor(rng() * entry.cols.length)]).multiplyScalar(0.9 + rng() * 0.2);
        inst.setColorAt(idx, col);
      });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      grp.add(inst);
      disposables.push(inst, mat);
    }
  }
  root.add(grp);
}

export function buildWorldProps(disposables) {
  const root = new THREE.Group();
  root.name = 'worldProps';
  for (const geo of Object.values(GEO)) disposables.push(geo);
  for (let zi = 0; zi < ZONES.length; zi += 1) placeZone(root, zi, disposables);
  return root;
}
