// 5권역 디오라마 해안 연출 (바다·얕은 물·해안 거품·바위·밑 스커트, 순수 렌더)
// 거품과 얕은 물은 실제 섬 윤곽(islandHeight)을 따라 놓는다.

import * as THREE from 'three';
import { islandHeight, ISLAND_BOUNDS } from './worldIsland.js';
import { WORLD_SCALE as K, WORLD_CZ } from './worldLayout.js';
import { getWorldTex } from './worldTextures.js';

const STEP = 0.3;
const SEA_Y = -0.4;
const MAX_SHORE_DIST = 16; // BFS 거리 상한: 이 깊이부터는 모두 '깊은 바다' 색으로 수렴
const SEA_SEG_X = 64;
const SEA_SEG_Z = 44;
const SHORE_COLOR = 0x9fe0d8; // 해안가 옅은 청록
const DEEP_COLOR = 0x1a4a73; // 먼 바다 짙은 남색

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
      if (d >= MAX_SHORE_DIST) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + dx, b = j + dz;
        if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
        if (!land[at(a, b)] && dist[at(a, b)] === -1) { dist[at(a, b)] = d + 1; next.push([a, b]); }
      }
    }
    frontier = next;
  }

  // 바다 판: 격자 위에서 해안 거리 기반 깊이 그라디언트
  // (인접 칸 샘플의 최소값을 취해 육지 경계가 계단지게 깨지지 않게 한다)
  const seaGeo = new THREE.PlaneGeometry(320, 220, SEA_SEG_X, SEA_SEG_Z);
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, transparent: true, opacity: 0.92, flatShading: true, vertexColors: true,
  });
  {
    const shore = new THREE.Color(SHORE_COLOR);
    const deep = new THREE.Color(DEEP_COLOR);
    const pos = seaGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const v = new THREE.Vector2();
    for (let vtx = 0; vtx < pos.count; vtx += 1) {
      // PlaneGeometry는 로컬 XY 평면: 회전(-PI/2) 후 x -> 월드 x, y -> -월드 z
      v.set(pos.getX(vtx), -pos.getY(vtx) + WORLD_CZ);
      const fi = (v.x - x0) / STEP - 0.5;
      const fj = (v.y - z0) / STEP - 0.5;
      let d = MAX_SHORE_DIST;
      for (let dj = -1; dj <= 1; dj += 1) {
        for (let di = -1; di <= 1; di += 1) {
          const ci = Math.min(nx - 1, Math.max(0, Math.round(fi) + di));
          const cj = Math.min(nz - 1, Math.max(0, Math.round(fj) + dj));
          if (!land[at(ci, cj)] && dist[at(ci, cj)] > 0) d = Math.min(d, dist[at(ci, cj)]);
        }
      }
      const t = Math.min(1, d / MAX_SHORE_DIST);
      const smooth = t * t * (3 - 2 * t); // 평활 스텝: 해안에서 빠르게 어두워지다 먼 바다에서 수렴
      colors[vtx * 3] = deep.r + (shore.r - deep.r) * (1 - smooth);
      colors[vtx * 3 + 1] = deep.g + (shore.g - deep.g) * (1 - smooth);
      colors[vtx * 3 + 2] = deep.b + (shore.b - deep.b) * (1 - smooth);
    }
    seaGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  const waterTex = getWorldTex('water');
  if (waterTex) {
    // 공유 캐시를 건드리지 않게 복제해서 한 타일이 약 6 단위가 되도록 반복한다
    const t = waterTex.clone();
    t.needsUpdate = true;
    t.repeat.set(320 / 6, 220 / 6);
    seaMat.map = t;
    seaMat.color.set(0x2a5a82); // 텍스처가 곱해져 어두워지므로 틴트를 조금 밝힌다
  }
  // 잔잔한 반짝임: 정점을 시간에 따라 수직으로 살짝 흔든다 (배열 할당 없음)
  const shimmer = { value: 0 };
  seaMat.onBeforeCompile = (shader) => {
    shader.uniforms.uShimmer = shimmer;
    shader.vertexShader = 'uniform float uShimmer;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n\ttransformed.z += sin(position.x * 0.35 + uShimmer * 1.4) * 0.03 + cos(position.y * 0.4 + uShimmer * 1.1) * 0.03;'
    );
  };
  seaMat.customProgramCacheKey = () => 'seaShimmer';
  root.userData.update = (dt) => { shimmer.value += dt; };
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
  const foamGeo = new THREE.BoxGeometry(0.18, 0.03, 0.12);
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xe6f1fa, flatShading: true, emissive: 0x2a4a6a, emissiveIntensity: 0.2, transparent: true, opacity: 0.9,
  });
  disposables.push(foamGeo, foamMat);
  for (const c of foamCells) {
    if (rng() < 0.3) continue;
    const mesh = new THREE.Mesh(foamGeo, foamMat);
    mesh.position.set(c.x + (rng() - 0.5) * 0.1, SEA_Y + 0.045, c.z + (rng() - 0.5) * 0.1);
    mesh.rotation.y = rng() * Math.PI;
    mesh.scale.setScalar(0.8 + rng() * 0.4);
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
