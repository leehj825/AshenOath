// 5권역 디오라마 소품 (죽은 나무·석상·화덕 등, 결정론적 PRNG 배치)

import * as THREE from 'three';
import { ZONES } from '../entities/zones.js';
import { WORLD_SCALE as K, zoneCenter, RIVER_PATH, LAVA_PATH, polyDist, roadDist, nearestNodeDist, nearestLandmarkDist } from './worldLayout.js';
import { islandHeight } from './worldIsland.js';
import { getWorldTex, texMat } from './worldTextures.js';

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

const GEO_KEYS = ['box', 'cone', 'cyl', 'ico', 'sphere'];

const ZONE_STYLE = {
  ashfield: { cols: [0x6b5f55, 0x8a7d70, 0x4a4038, 0x9a5a3a], em: 0 },
  thornwood: { cols: [0x3f5a35, 0x5a7a45, 0x2f4a2a, 0x7a5a3a], em: 0.25 },
  crypt: { cols: [0x4a5560, 0x5a6570, 0x3a4550, 0x6a7a85], em: 0.2 },
  fortress: { cols: [0x7a4a3a, 0x9a3a2a, 0xb0603a, 0x5a3a2a], em: 0.5 },
  throne: { cols: [0x3a2f45, 0x5a3a6a, 0x7a2a2a, 0x9a4a3a], em: 0.6 },
};

function placeZone(root, zi, disposables) {
  const zone = ZONES[zi];
  const rng = mulberry32(0x5e8 + zi * 0x9e37);
  const style = ZONE_STYLE[zone.id];

  const grp = new THREE.Group();
  grp.name = 'props-' + zone.id;

  const [cx, cz] = zoneCenter(zi);
  let placed = 0;
  for (let k = 0; k < 900 && placed < 55; k += 1) {
    const ang = rng() * Math.PI * 2;
    const rad = (1.2 + rng() * 4.2) * K;
    const x = cx + Math.cos(ang) * rad;
    const z = cz + Math.sin(ang) * rad * 0.8;
    const h = islandHeight(x, z);
    if (h === null || h < -0.05 || blocked(x, z)) continue;

    const geo = GEO[GEO_KEYS[placed % GEO_KEYS.length]];
    const color = style.cols[placed % style.cols.length];
    const accent = placed % 5 === 0;
    // 발광(accent) 소품은 질감 없이, 나머지는 돌/성벽 질감
    const mat = accent
      ? new THREE.MeshStandardMaterial({ color, flatShading: true, emissive: color, emissiveIntensity: style.em })
      : texMat(color, placed % 2 === 0 ? 'stone' : 'wall');
    const mesh = new THREE.Mesh(geo, mat);
    const sc = (0.7 + rng() * 0.7) * 0.7;
    mesh.position.set(x, h + 0.25 * sc, z);
    mesh.rotation.y = rng() * Math.PI;
    mesh.scale.setScalar(sc);
    grp.add(mesh);
    disposables.push(mat);
    placed += 1;
  }

  root.add(grp);
}

export function buildWorldProps(disposables) {
  const root = new THREE.Group();
  root.name = 'worldProps';

  for (const geo of Object.values(GEO)) disposables.push(geo);

  for (let zi = 0; zi < ZONES.length; zi += 1) {
    placeZone(root, zi, disposables);
  }

  return root;
}
