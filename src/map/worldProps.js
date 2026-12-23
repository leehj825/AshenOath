// 5권역 디오라마 소품 (죽은 나무·석상·화덕 등, 결정론적 PRNG 배치)

import * as THREE from 'three';
import { ZONES } from '../entities/zones.js';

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
  const zx = -9.6 + zi * 4.8;
  const rng = mulberry32(0x5e8 + zi * 0x9e37);
  const style = ZONE_STYLE[zone.id];

  const grp = new THREE.Group();
  grp.name = 'props-' + zone.id;

  for (let k = 0; k < 28; k += 1) {
    const side = k % 2 === 0 ? -1 : 1;
    const dx = side * (1.4 + (k % 3) * 0.7);
    const x = zx + dx;
    const rz = -4 + (k * 0.6) % 8;
    if (Math.abs(x - zx) < 1.2) continue;

    const geo = GEO[GEO_KEYS[k % GEO_KEYS.length]];
    const color = style.cols[k % style.cols.length];
    const accent = k % 5 === 0;
    const mat = new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      emissive: accent ? color : 0x000000,
      emissiveIntensity: accent ? style.em : 0,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.25, rz);
    mesh.rotation.y = rng() * Math.PI;
    mesh.scale.setScalar(0.8 + rng() * 0.4);
    grp.add(mesh);
    disposables.push(mat);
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
