// 5권역 디오라마 해안 연출 (바다·얕은 물·해안 거품·바위·밑 스커트, 순수 렌더)
// 거품과 얕은 물은 실제 섬 윤곽(islandHeight)을 따라 놓는다.

import * as THREE from 'three';
import { islandHeight, ISLAND_BOUNDS } from './worldIsland.js';
import { WORLD_SCALE as K, WORLD_CZ } from './worldLayout.js';
import { getWorldTex } from './worldTextures.js';

const STEP = 0.3;
const SEA_Y = -0.4;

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

export function buildWorldCoast(disposables) {
  const root = new THREE.Group();
  root.name = 'worldCoast';
  const rng = mulberry32(0x51a5);

  // 칸 격자: 육지/물 구분 + 해안으로부터의 거리
  const nx = Math.ceil((ISLAND_BOUNDS.maxX - ISLAND_BOUNDS.minX) / STEP) + 8;
  const nz = Math.ceil((ISLAND_BOUNDS.maxZ - ISLAND_BOUNDS.minZ) / STEP) + 8;
  const x0 = ISLAND_BOUNDS.minX - 4;
  const z0 = ISLAND_BOUNDS.minZ - 4;
  const land = new Uint8Array(nx * nz);
  const dist = new Int16Array(nx * nz).fill(-1);
  const at = (i, j) => j * nx + i;
  const cxOf = (i) => x0 + (i + 0.5) * STEP;
  const czOf = (j) => z0 + (j + 0.5) * STEP;
  let frontier = [];
  for (let j = 0; j < nz; j += 1) {
    for (let i = 0; i < nx; i += 1) {
      if (islandHeight(cxOf(i), czOf(j)) !== null) { land[at(i, j)] = 1; dist[at(i, j)] = 0; }
    }
  }
  for (let j = 0; j < nz; j += 1) {
    for (let i = 0; i < nx; i += 1) {
      if (land[at(i, j)]) continue;
      const touch = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => {
        const a = i + dx, b = j + dz;
        return a >= 0 && b >= 0 && a < nx && b < nz && land[at(a, b)];
      });
      if (touch) { dist[at(i, j)] = 1; frontier.push([i, j]); }
    }
  }
  while (frontier.length) {
    const next = [];
    for (const [i, j] of frontier) {
      const d = dist[at(i, j)];
      if (d >= 4) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + dx, b = j + dz;
        if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
        if (!land[at(a, b)] && dist[at(a, b)] === -1) { dist[at(a, b)] = d + 1; next.push([a, b]); }
      }
    }
    frontier = next;
  }

  // 바다 판
  const seaGeo = new THREE.PlaneGeometry(320, 220);
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0x1b3d5a, transparent: true, opacity: 0.92, flatShading: true,
  });
  const waterTex = getWorldTex('water');
  if (waterTex) {
    // 공유 캐시를 건드리지 않게 복제해서 한 타일이 약 6 단위가 되도록 반복한다
    const t = waterTex.clone();
    t.needsUpdate = true;
    t.repeat.set(320 / 6, 220 / 6);
    seaMat.map = t;
    seaMat.color.set(0x2a5a82); // 텍스처가 곱해져 어두워지므로 틴트를 조금 밝힌다
  }
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.name = 'worldSea';
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, SEA_Y, WORLD_CZ);
  disposables.push(sea, seaGeo);
  root.add(sea);

  // 얕은 물 띠 (해안에서 3칸까지, 멀수록 진하게)
  const shallow = [];
  const foamCells = [];
  for (let j = 0; j < nz; j += 1) {
    for (let i = 0; i < nx; i += 1) {
      const d = dist[at(i, j)];
      if (land[at(i, j)] || d < 1 || d > 3) continue;
      shallow.push({ x: cxOf(i), z: czOf(j), d });
      if (d === 1) foamCells.push({ x: cxOf(i), z: czOf(j) });
    }
  }
  const shGeo = new THREE.BoxGeometry(STEP, 0.04, STEP);
  const shMat = new THREE.MeshStandardMaterial({ flatShading: true, transparent: true, opacity: 0.85 });
  const shMesh = new THREE.InstancedMesh(shGeo, shMat, shallow.length);
  shMesh.name = 'worldShallows';
  const mtx = new THREE.Matrix4();
  const col = new THREE.Color();
  const SH = [0x4f93a8, 0x3a7894, 0x2b5d7e];
  shallow.forEach((c, k) => {
    mtx.makeTranslation(c.x, SEA_Y + 0.02, c.z);
    shMesh.setMatrixAt(k, mtx);
    col.set(SH[c.d - 1]).multiplyScalar(0.92 + rng() * 0.16);
    shMesh.setColorAt(k, col);
  });
  shMesh.instanceMatrix.needsUpdate = true;
  if (shMesh.instanceColor) shMesh.instanceColor.needsUpdate = true;
  disposables.push(shMesh, shGeo, shMat);
  root.add(shMesh);

  // 해안 거품: 물가 첫 칸 위에 흰 조각
  const foam = new THREE.Group();
  foam.name = 'worldFoam';
  const foamGeo = new THREE.BoxGeometry(0.28, 0.05, 0.2);
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xe6f1fa, flatShading: true, emissive: 0x2a4a6a, emissiveIntensity: 0.2, transparent: true, opacity: 0.9,
  });
  disposables.push(foamGeo, foamMat);
  for (const c of foamCells) {
    if (rng() < 0.3) continue;
    const mesh = new THREE.Mesh(foamGeo, foamMat);
    mesh.position.set(c.x + (rng() - 0.5) * 0.2, SEA_Y + 0.06, c.z + (rng() - 0.5) * 0.2);
    mesh.rotation.y = rng() * Math.PI;
    mesh.scale.setScalar(0.7 + rng() * 0.6);
    foam.add(mesh);
  }
  root.add(foam);

  // 바위섬: 해안 2~4칸 바깥에 드문드문
  const rocks = new THREE.Group();
  rocks.name = 'worldRocks';
  const rockGeo = new THREE.IcosahedronGeometry(0.4, 0);
  disposables.push(rockGeo);
  const farCells = shallow.filter(c => c.d >= 2);
  for (let k = 0; k < 34 && farCells.length; k += 1) {
    const c = farCells[Math.floor(rng() * farCells.length)];
    const mat = new THREE.MeshStandardMaterial({ color: 0x4a4a55, flatShading: true });
    const mesh = new THREE.Mesh(rockGeo, mat);
    const sc = 0.6 + rng() * 1.0;
    mesh.position.set(c.x, SEA_Y + 0.1 * sc, c.z);
    mesh.scale.set(sc, sc * (0.8 + rng() * 0.8), sc);
    mesh.rotation.y = rng() * 3;
    rocks.add(mesh);
    disposables.push(mat);
  }
  root.add(rocks);

  // 섬 밑동 스커트: 섬 아래로 늘어진 뾰족한 바위
  const skirt = new THREE.Group();
  skirt.name = 'worldSkirt';
  const coneGeo = new THREE.ConeGeometry(1.0, 2.4, 5);
  disposables.push(coneGeo);
  for (let k = 0; k < 24; k += 1) {
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x3a3a42).multiplyScalar(0.5 + rng() * 0.3), flatShading: true });
    const cone = new THREE.Mesh(coneGeo, mat);
    cone.rotation.x = Math.PI;
    const sc = 0.6 + rng() * 1.1;
    cone.scale.set(sc, sc, sc);
    cone.position.set((-8 + rng() * 16) * K, -3.4 - sc * 0.6, WORLD_CZ + (rng() - 0.5) * 6 * K);
    skirt.add(cone);
    disposables.push(mat);
  }
  root.add(skirt);

  return root;
}
