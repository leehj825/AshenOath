// 5권역 디오라마 해안 연출 (바다·흰물결·바위·섬 밑 스커트, 순수 렌더)

import * as THREE from 'three';
import { islandHeight } from './worldIsland.js';

const CENTER = { x: 0, z: -1.25 };
const FOAM_DIR = 36;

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

// 중심에서 바깥으로 걸어 마지막 육지 셀(해안선) 찾기
function coastPoint(angle) {
  const step = 0.5;
  const maxSteps = 40;
  let lastX = CENTER.x, lastZ = CENTER.z;
  for (let s = 1; s <= maxSteps; s += 1) {
    const x = CENTER.x + Math.cos(angle) * s * step;
    const z = CENTER.z + Math.sin(angle) * s * step;
    if (islandHeight(x, z) === null) break;
    lastX = x;
    lastZ = z;
  }
  return { x: lastX, z: lastZ, h: islandHeight(lastX, lastZ) };
}

export function buildWorldCoast(disposables) {
  const root = new THREE.Group();
  root.name = 'worldCoast';

  const seaGeo = new THREE.PlaneGeometry(48, 28);
  const foamGeo = new THREE.BoxGeometry(0.6, 0.05, 0.6);
  const rockGeo = new THREE.IcosahedronGeometry(0.4, 0);
  disposables.push(seaGeo, foamGeo, rockGeo);

  const sea = new THREE.Mesh(
    seaGeo,
    new THREE.MeshStandardMaterial({
      color: 0x16324a,
      transparent: true,
      opacity: 0.8,
      flatShading: true,
    }),
  );
  sea.name = 'worldSea';
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.4, CENTER.z);
  disposables.push(sea);
  root.add(sea);

  const foam = new THREE.Group();
  foam.name = 'worldFoam';
  const rng = mulberry32(0x51a5);
  for (let i = 0; i < FOAM_DIR; i += 1) {
    const angle = (i / FOAM_DIR) * Math.PI * 2;
    const c = coastPoint(angle);
    if (c.h === null) continue;
    const mat = new THREE.MeshStandardMaterial({
      color: 0xdfeaf5,
      flatShading: true,
      emissive: 0x2a4a6a,
      emissiveIntensity: 0.15,
    });
    const mesh = new THREE.Mesh(foamGeo, mat);
    mesh.position.set(c.x, 0.0, c.z);
    mesh.rotation.y = rng() * Math.PI;
    mesh.scale.setScalar(0.8 + rng() * 0.5);
    foam.add(mesh);
    disposables.push(mat);
  }
  root.add(foam);

  const rocks = new THREE.Group();
  rocks.name = 'worldRocks';
  for (let i = 0; i < FOAM_DIR; i += 4) {
    const angle = (i / FOAM_DIR) * Math.PI * 2;
    const c = coastPoint(angle);
    if (c.h === null) continue;
    const mat = new THREE.MeshStandardMaterial({ color: 0x4a4a55, flatShading: true });
    const mesh = new THREE.Mesh(rockGeo, mat);
    mesh.position.set(c.x + Math.cos(angle) * 0.5, 0.0, c.z + Math.sin(angle) * 0.5);
    mesh.scale.setScalar(0.7 + rng() * 0.6);
    rocks.add(mesh);
    disposables.push(mat);
  }
  root.add(rocks);

  const skirt = new THREE.Group();
  skirt.name = 'worldSkirt';
  const skirtLevels = [
    { scale: 0.92, thick: 0.4, shade: 0.7 },
    { scale: 0.7, thick: 0.55, shade: 0.55 },
    { scale: 0.5, thick: 0.65, shade: 0.45 },
    { scale: 0.32, thick: 0.8, shade: 0.35 },
  ];
  let topY = -0.2;
  for (const lvl of skirtLevels) {
    const geo = new THREE.BoxGeometry(24 * lvl.scale, lvl.thick, 9 * lvl.scale);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x3a3a42).multiplyScalar(lvl.shade),
      flatShading: true,
    });
    const slab = new THREE.Mesh(geo, mat);
    slab.name = 'skirt-' + lvl.scale;
    slab.position.set(0, topY - lvl.thick / 2, CENTER.z);
    skirt.add(slab);
    disposables.push(slab, geo);
    topY -= lvl.thick;
  }
  root.add(skirt);

  return root;
}
