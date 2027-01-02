// 숲·지하묘지·요새·왕좌의 구조물과 바다. 좌표는 1200px 평면도 기준.
import * as THREE from 'three';
import { at, ROAD_POINTS, MODEL_NODES, MODEL_ENDLESS } from '../worldModelLayout.js';
import { sample, REGIONS, DESERT_COAST, PX, hash } from './terrain.js';
import { rng, canvas, toTexture, rockTexture, brickTexture, woodTexture } from './textures.js';

// 길·노드에서 월드 거리로 얼마나 떨어졌는지
export function roadDistance(x, z) {
  let best = Infinity;
  for (let i = 1; i < ROAD_POINTS.length; i++) {
    const a = ROAD_POINTS[i - 1], b = ROAD_POINTS[i];
    const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz;
    const t = l ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l)) : 0;
    best = Math.min(best, Math.hypot(x - a.x - dx * t, z - a.z - dz * t));
  }
  return best;
}
const nodeDistance = (x, z) => Math.min(...[...MODEL_NODES.flat(), MODEL_ENDLESS].map(([nx, nz]) => Math.hypot(x - nx, z - nz)));

export function buildProps() {
  const group = new THREE.Group();
  group.name = 'props';
  const r = rng(31);
  const std = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true, ...opts });
  const stoneTex = rockTexture(32, '#d2d2d2'), brick = brickTexture(33, '#cfcfcf'), wood = woodTexture(34);
  const M = {
    stone: std({ map: stoneTex, color: 0x8f9a90 }), mossStone: std({ map: stoneTex, color: 0x6f8f7c }),
    gray: std({ map: stoneTex, color: 0x99938a }), basalt: std({ map: stoneTex, color: 0x50342f }),
    fortWall: std({ map: brick, color: 0xb39286 }), fortCap: std({ map: brick, color: 0x8c6b62 }),
    wood: std({ map: wood }), trunk: std({ map: wood, color: 0x9a7b66 }),
    leaf: std({ color: 0x4f7030 }), leaf2: std({ color: 0x668a36 }), pine: std({ color: 0x2f5a3a }),
    dark: std({ color: 0x1c1418 }), roof: std({ color: 0x4a5c58 }), thatch: std({ color: 0x7a5a34 }),
    obsidian: std({ map: stoneTex, color: 0x6a4e88 }),
    crystal: std({ color: 0xb070ff, emissive: 0x8a30e0, emissiveIntensity: 1.1 }),
    flame: new THREE.MeshBasicMaterial({ color: 0xff9a2a }), ember: new THREE.MeshBasicMaterial({ color: 0xffd060 }),
    window: new THREE.MeshBasicMaterial({ color: 0xffb347 }),
  };
  const ground = (px, py) => sample(px, py)?.h ?? 0;
  const add = (geo, mat, x, y, z, ry = 0, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.castShadow = cast; m.receiveShadow = true;
    group.add(m);
    return m;
  };
  const GEO = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cone: new THREE.ConeGeometry(0.5, 1, 4),
    spike: new THREE.ConeGeometry(0.5, 1, 5),
    cyl: new THREE.CylinderGeometry(0.4, 0.5, 1, 6),
    crystal: new THREE.OctahedronGeometry(0.5),
  };
  // 바닥 기준 상자: 평면도 (px, py), 높이 y에서 w×h×d
  const box = (px, py, y, w, h, d, mat, ry = 0) => {
    const [x, z] = at([px, py]);
    const m = add(GEO.box, mat, x, y + h / 2, z, ry);
    m.scale.set(w, h, d);
    return m;
  };
  const shape = (geo, px, py, y, w, h, d, mat, ry = 0) => {
    const m = box(px, py, y, w, h, d, mat, ry);
    m.geometry = geo;
    return m;
  };

  // ---------- 나무 ----------
  const canopy = [new THREE.BoxGeometry(1, 1, 1)];
  const inst = (geo, mat, list) => {
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    const d = new THREE.Object3D();
    list.forEach(([x, y, z, sx, sy, sz, ry], i) => {
      d.position.set(x, y, z); d.scale.set(sx, sy, sz); d.rotation.set(0, ry, 0); d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    });
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  };
  const trunks = [], leaves = [], leaves2 = [], pines = [];
  const occupied = [];
  const free = (px, py, gap) => {
    const [x, z] = at([px, py]);
    if (roadDistance(x, z) < 1 || nodeDistance(x, z) < 2) return null;
    if (occupied.some(([ox, oz, og]) => Math.hypot(x - ox, z - oz) < (gap + og) / 2)) return null;
    return [x, z];
  };
  const LABEL_SPOTS = [[290, 340]];
  for (let i = 0; i < 5000 && occupied.length < 230; i++) {
    const px = 170 + r() * 830, py = 60 + r() * 600;
    const c = sample(px, py);
    if (!c || c.peak || c.water || (c.mat !== 'forest' && c.mat !== 'north')) continue;
    if (c.mat === 'north' && r() < 0.6) continue;
    if ([[-12, 0], [12, 0], [0, -12], [0, 12]].some(([dx, dy]) => (sample(px + dx, py + dy)?.h ?? -1) < c.h - 0.4)) continue;
    if (LABEL_SPOTS.some(([lx, ly]) => Math.hypot(px - lx, py - ly) < 22)) continue;
    const p = free(px, py, 0.9);
    if (!p) continue;
    const [x, z] = p;
    occupied.push([x, z, 0.9]);
    const y = c.h, s = 0.75 + r() * 0.45;
    const conifer = r() < (px < 330 || py < 280 ? 0.65 : 0.2);
    trunks.push([x, y + 0.25 * s, z, 0.16 * s, 0.5 * s, 0.16 * s, 0]);
    if (conifer) {
      for (let k = 0; k < 3; k++) pines.push([x, y + (0.55 + k * 0.34) * s, z, (0.95 - k * 0.24) * s, 0.55 * s, (0.95 - k * 0.24) * s, Math.PI / 4]);
    } else {
      const list = r() < 0.5 ? leaves : leaves2;
      const ry = r() * 1.5;
      list.push([x, y + 0.75 * s, z, 0.85 * s, 0.55 * s, 0.85 * s, ry]);
      list.push([x + (r() - 0.5) * 0.25, y + 1.12 * s, z + (r() - 0.5) * 0.25, 0.55 * s, 0.35 * s, 0.55 * s, ry]);
      list.push([x + 0.35 * s * (r() < 0.5 ? 1 : -1), y + 0.62 * s, z + (r() - 0.5) * 0.4, 0.4 * s, 0.36 * s, 0.4 * s, ry]);
    }
  }
  inst(GEO.cyl, M.trunk, trunks);
  inst(canopy[0], M.leaf, leaves);
  inst(canopy[0], M.leaf2, leaves2);
  inst(GEO.cone, M.pine, pines);

  // 고목: 뒤틀린 큰 나무
  const limb = (from, dir, len, rad, depth) => {
    const to = from.clone().addScaledVector(dir, len);
    const m = add(GEO.cyl, M.trunk, 0, 0, 0);
    m.position.copy(from).lerp(to, 0.5);
    m.scale.set(rad * 2, len, rad * 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    if (depth <= 0) return to;
    for (let i = 0; i < 3; i++) {
      const d = dir.clone().add(new THREE.Vector3(r() - 0.5, r() * 0.5 - 0.1, r() - 0.5).multiplyScalar(1.7)).normalize();
      limb(to, d, len * 0.7, rad * 0.6, depth - 1);
    }
    return to;
  };
  for (const [px, py] of [[352, 338], [455, 318], [420, 262], [300, 402]]) {
    const [x, z] = at([px, py]);
    limb(new THREE.Vector3(x, ground(px, py), z), new THREE.Vector3(0.05, 1, 0).normalize(), 1.5, 0.24, 2); // 잎 없는 가지
  }
  // 풀숲 사이 작은 사당
  const shrine = (px, py) => {
    const y = ground(px, py);
    box(px, py, y, 1.1, 0.2, 1.1, M.gray);
    box(px, py, y + 0.2, 0.75, 0.75, 0.75, M.gray);
    shape(GEO.cone, px, py, y + 0.95, 1.25, 0.5, 1.25, M.roof, Math.PI / 4);
    box(px, py + 17, y + 0.22, 0.22, 0.38, 0.05, M.window);
  };
  shrine(447, 398); shrine(372, 522);
  // 협곡의 나무다리
  const bridge = (px0, px1, py, y) => {
    for (let px = px0; px <= px1; px += 4.5) box(px, py, y - 0.08 + r() * 0.03, 0.17, 0.09, 1.1, M.wood);
    for (const dy of [-13, 13]) {
      box((px0 + px1) / 2, py + dy, y + 0.38, (px1 - px0) * PX + 0.2, 0.07, 0.07, M.wood);
      for (let px = px0; px <= px1; px += 12) box(px, py + dy, y - 0.6, 0.11, 1.05, 0.11, M.wood);
    }
  };
  bridge(536, 576, 622, 1.05);

  // ---------- 가라앉은 지하묘지 ----------
  const arch = (px, py, y, w, ry, mat = M.mossStone) => {
    const [x, z] = at([px, py]);
    const side = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
    for (const s of [-1, 1]) {
      const p = add(GEO.box, mat, x + side.x * s * w / 2, y + 0.65, z + side.z * s * w / 2, ry);
      p.scale.set(0.26, 1.3, 0.3);
    }
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI, ox = -Math.cos(a) * w / 2;
      const m = add(GEO.box, mat, x + side.x * ox, y + 1.3 + Math.sin(a) * w * 0.34, z + side.z * ox, ry);
      m.scale.set(w / 4.2, 0.24, 0.3);
    }
  };
  const temple = (px, py, y, w, d) => {
    box(px, py, y, w + 0.3, 0.2, d + 0.3, M.stone);
    box(px, py - (d * 0.18) / PX, y + 0.2, w * 0.8, 0.9, d * 0.55, M.mossStone);
    for (const i of [-1.5, -0.5, 0.5, 1.5]) shape(GEO.cyl, px + (i * w * 0.26) / PX, py + (d * 0.36) / PX, y + 0.2, 0.22, 0.9, 0.22, M.stone);
    box(px, py, y + 1.1, w + 0.15, 0.18, d + 0.15, M.stone);
    box(px, py, y + 1.28, w * 0.8, 0.18, d * 0.8, M.roof);
    box(px, py, y + 1.46, w * 0.5, 0.16, d * 0.55, M.roof);
    box(px, py + (d * 0.1) / PX, y + 0.2, 0.36, 0.6, 0.06, M.dark);
  };
  temple(740, 478, 2.4, 2, 1.3);
  temple(678, 478, 1.9, 1.3, 1);
  temple(793, 560, 1.9, 1.1, 1);
  temple(640, 425, 0.9, 1.2, 1);
  for (const [px, py, w, ry] of [[700, 452, 1.8, 0], [780, 455, 1.5, 0], [668, 548, 1.2, 1.57], [806, 515, 1.2, 1.57], [600, 562, 1.3, 0.3], [600, 690, 1.3, 1.2], [775, 660, 1.4, 0], [622, 500, 1.1, 1.2]]) {
    arch(px, py, ground(px, py), w, ry);
  }
  for (let i = 0; i < 260; i++) { // 부러진 기둥·비석·돌무더기
    const px = 556 + r() * 272, py = 372 + r() * 380;
    const c = sample(px, py);
    if (!c || c.region !== 'crypt' || c.peak) continue;
    const p = free(px, py, 0.6);
    if (!p) continue;
    occupied.push([p[0], p[1], 0.6]);
    const h = c.water ? 0.25 + r() * 0.7 : 0.15 + r() * 0.5;
    if (r() < 0.35) {
      shape(GEO.cyl, px, py, c.h - 0.2, 0.26, h + 0.6, 0.26, M.stone);
      box(px, py, c.h + h + 0.4, 0.36, 0.12, 0.36, M.stone);
    } else box(px, py, c.h - (c.water ? 0.25 : 0), 0.18 + r() * 0.35, h, 0.18 + r() * 0.2, r() < 0.5 ? M.mossStone : M.stone, r() * 0.4);
  }
  box(596, 712, 0.1, 0.7, 0.4, 0.7, M.stone); // 물속 오벨리스크
  box(596, 712, 0.5, 0.34, 1.3, 0.34, M.mossStone);
  shape(GEO.cone, 596, 712, 1.8, 0.48, 0.35, 0.48, M.mossStone, Math.PI / 4);
  
  // ---------- 불씨 요새 ----------
  const flames = [];
  const brazier = (px, py, y) => {
    shape(GEO.cyl, px, py, y, 0.3, 0.45, 0.3, M.dark);
    box(px, py, y + 0.45, 0.46, 0.12, 0.46, M.dark);
    const [x, z] = at([px, py]);
    for (const [s, h, mat] of [[0.34, 0.55, M.flame], [0.18, 0.4, M.ember]]) {
      const f = add(GEO.spike, mat, x, y + 0.57 + h / 2, z, 0, false);
      f.scale.set(s, h, s);
      f.userData.animate = true;
      flames.push(f);
    }
  };
  const crenels = (px, py, y, w, d, mat) => {
    const nx = Math.max(2, Math.round(w / 0.4)), nz = Math.max(2, Math.round(d / 0.4));
    for (let i = 0; i < nx; i++) for (const s of [-1, 1]) box(px + (-w / 2 + 0.11 + (i * (w - 0.22)) / (nx - 1)) / PX, py + (s * (d / 2 - 0.09)) / PX, y, 0.2, 0.22, 0.18, mat);
    for (let i = 1; i < nz - 1; i++) for (const s of [-1, 1]) box(px + (s * (w / 2 - 0.09)) / PX, py + (-d / 2 + 0.11 + (i * (d - 0.22)) / (nz - 1)) / PX, y, 0.18, 0.22, 0.2, mat);
  };
  const tower = (px, py, y, s, h) => {
    box(px, py, y, s, h, s, M.fortWall);
    box(px, py, y + h, s + 0.22, 0.2, s + 0.22, M.fortCap);
    crenels(px, py, y + h + 0.2, s + 0.22, s + 0.22, M.fortCap);
    box(px, py + (s / 2 + 0.005) / PX, y + h * 0.55, 0.14, 0.3, 0.03, M.window);
  };
  const wall = (a, b, y, h) => {
    const [x0, z0] = at(a), [x1, z1] = at(b);
    const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0);
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    box(mid[0], mid[1], y, len, h, 0.42, M.fortWall, ry);
    box(mid[0], mid[1], y + h, len, 0.12, 0.56, M.fortCap, ry);
    for (let i = 0; i < Math.floor(len / 0.5); i++) {
      const f = (i + 0.5) / Math.floor(len / 0.5);
      box(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, y + h + 0.12, 0.24, 0.2, 0.46, M.fortCap, ry);
    }
  };
  // 윗성: 아랫길 쪽에 문을 낸 성벽과 본성
  for (const [a, b] of [[[752, 724], [876, 724]], [[752, 724], [752, 826]], [[876, 724], [876, 826]], [[752, 826], [797, 826]], [[833, 826], [876, 826]]]) wall(a, b, 1.9, 0.8);
  for (const [px, py] of [[752, 724], [876, 724], [752, 826], [876, 826]]) tower(px, py, 1.9, 0.9, 1.5);
  tower(797, 826, 1.9, 0.5, 1.2); tower(833, 826, 1.9, 0.5, 1.2);
  box(815, 744, 1.9, 2.4, 1.5, 1.2, M.fortWall); // 본성
  box(815, 744, 3.4, 2.6, 0.18, 1.4, M.fortCap);
  crenels(815, 744, 3.58, 2.6, 1.4, M.fortCap);
  tower(815, 736, 3.4, 0.8, 0.8);
  for (const px of [792, 815, 838]) box(px, 767, 2.35, 0.22, 0.42, 0.04, M.window);
  // 바깥 성곽
  const outer = [[655, 866], [628, 866], [592, 900], [592, 1000], [645, 1046]];
  for (let i = 1; i < outer.length; i++) wall(outer[i - 1], outer[i], ground(...outer[i]), 0.65);
  for (const [px, py] of [[655, 866], [592, 900], [592, 960], [645, 1046]]) tower(px, py, ground(px, py), 0.75, 1.15);
  wall([806, 1012], [806, 1072], 1, 0.65); tower(806, 1012, 1, 0.65, 1.05); tower(806, 1072, 1, 0.65, 1.05);
  for (const [px, py] of [[722, 890], [850, 905], [640, 985], [780, 1048], [706, 1112], [806, 800], [826, 870]]) brazier(px, py, ground(px, py));
  for (const [px, py] of [[632, 900], [650, 945]]) { // 성 안 오두막
    const y = ground(px, py);
    box(px, py, y, 0.75, 0.5, 0.6, M.basalt);
    shape(GEO.cone, px, py, y + 0.5, 1.1, 0.45, 0.9, M.thatch, Math.PI / 4);
  }
  const spikes = (px, py, y, s, h, mat) => {
    shape(GEO.spike, px, py, y - 0.1, s, h, s, mat, r() * 3);
    shape(GEO.spike, px + 6, py + 4, y - 0.1, s * 0.6, h * 0.6, s * 0.6, mat, r() * 3);
  };
  for (let i = 0; i < 400; i++) { // 현무암 가시바위
    const px = 520 + r() * 360, py = 760 + r() * 370;
    const c = sample(px, py);
    if (!c || c.peak || c.mat !== 'fort') continue;
    const p = free(px, py, 0.9);
    if (!p) continue;
    occupied.push([p[0], p[1], 0.9]);
    spikes(px, py, c.h, 0.25 + r() * 0.35, 0.25 + r() * 0.7, M.basalt);
  }
  // 남쪽 용암 폭포
  for (const [w, mat, z] of [[0.75, M.flame, 0], [0.34, M.ember, 1.5]]) box(724, 1130 + z, -0.1, w, 0.68, 0.14, mat);

  // ---------- 잿빛 왕좌 ----------
  const crystal = (px, py, y, s) => {
    const m = shape(GEO.crystal, px, py, y, s * 0.55, s, s * 0.55, M.crystal);
    m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5);
    m.castShadow = false;
  };
  const ty = 3.4;
  box(995, 742, ty, 1.7, 0.35, 1.5, M.obsidian);
  box(995, 736, ty + 0.35, 1.2, 0.3, 1, M.obsidian);
  box(995, 726, ty + 0.65, 0.8, 1.7, 0.4, M.dark); // 왕좌 등받이
  for (const dx of [-24, 0, 24]) shape(GEO.cone, 995 + dx, 726, ty + 2.35, 0.34, dx ? 0.9 : 1.4, 0.34, M.obsidian, Math.PI / 4);
  crystal(995, 732, ty + 1.15, 0.85);
  for (const [dx, dy, h] of [[-38, -14, 2.1], [38, -14, 2.4], [-40, 30, 1.4], [40, 30, 1.5]]) {
    box(995 + dx, 745 + dy, ty - 1, 0.55, h + 1, 0.55, M.obsidian);
    shape(GEO.cone, 995 + dx, 745 + dy, ty + h, 0.75, 1, 0.75, M.obsidian, Math.PI / 4);
    crystal(995 + dx, 745 + dy, ty + h + 0.95, 0.4);
  }
  for (const [px0, py0, py1, y0, y1, w] of [[995, 815, 783, 2, 2.6, 1.2], [995, 778, 768, 2.6, 3.4, 1], [960, 880, 854, 1.5, 2, 0.9]]) {
    const n = 5;
    for (let i = 0; i < n; i++) box(px0, py0 + ((py1 - py0) * i) / (n - 1), y0 - 0.2, w, ((y1 - y0) * (i + 1)) / n + 0.2, ((py0 - py1) * PX) / n + 0.08, M.obsidian);
  }
  for (const [px, py] of [[955, 806], [1008, 806], [925, 868], [1018, 848], [905, 905], [1000, 905], [948, 968], [1035, 800], [885, 948]]) {
    const y = ground(px, py);
    crystal(px, py, y - 0.05, 0.75); crystal(px + 7, py + 3, y - 0.1, 0.45);
  }
  for (let i = 0; i < 500; i++) { // 뾰족한 검은 바위
    const px = 880 + r() * 290, py = 690 + r() * 350;
    const c = sample(px, py);
    if (!c || (c.mat !== 'throne' && c.mat !== 'obsidian')) continue;
    const p = free(px, py, 0.7);
    if (!p || Math.hypot(px - 995, py - 745) < 66) continue;
    occupied.push([p[0], p[1], 0.7]);
    spikes(px, py, c.h, 0.35 + r() * 0.5, 0.5 + r() * (c.peak ? 1.5 : 0.8), M.obsidian);
  }

  group.userData.flames = flames;
  return group;
}

// 짙은 청록 바다, 해안의 얕은 물과 물거품, 암초
export function buildWater() {
  const group = new THREE.Group();
  group.name = 'water';
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: 0x27505f, roughness: 0.55, metalness: 0.15 }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = 0.06;
  sea.receiveShadow = true;
  group.add(sea);
  // 해안선을 굵기를 달리해 겹쳐 그려 얕은 물과 물거품을 만든다
  const W = 2048, k = W / 1200;
  const [c, x] = canvas(W);
  const coasts = [DESERT_COAST, ...Object.values(REGIONS)];
  x.lineJoin = x.lineCap = 'round';
  const pass = (width, color, alpha) => {
    const [layer, l] = canvas(W);
    l.strokeStyle = l.fillStyle = color;
    l.lineJoin = l.lineCap = 'round';
    l.lineWidth = width * 2 * k;
    for (const poly of coasts) {
      l.beginPath();
      poly.forEach(([px, py], i) => l[i ? 'lineTo' : 'moveTo'](px * k, py * k));
      l.closePath();
      l.stroke();
      l.fill();
    }
    x.globalAlpha = alpha;
    x.drawImage(layer, 0, 0);
  };
  pass(46, '#3e8086', 0.14);
  pass(34, '#3e8086', 0.18);
  pass(24, '#46949a', 0.25);
  pass(15, '#60b0ac', 0.5);
  pass(6, '#def2ec', 0.8);
  x.globalAlpha = 1;
  const tex = toTexture(c, false);
  const size = 1200 * PX;
  const shore = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  shore.rotation.x = -Math.PI / 2;
  shore.position.y = 0.1;
  group.add(shore);
  // 암초
  const r = rng(41);
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x77736a, flatShading: true, roughness: 0.95 });
  let placed = 0;
  for (let i = 0; i < 900 && placed < 70; i++) {
    const px = 20 + r() * 1160, py = 20 + r() * 1160;
    const near = (d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([dx, dy]) => sample(px + dx, py + dy));
    if (sample(px, py) || !near(45) || near(12)) continue;
    const m = new THREE.Mesh(geo, mat);
    const [wx, wz] = at([px, py]);
    m.position.set(wx, 0.05, wz);
    m.scale.setScalar(0.12 + hash(i, 3) * 0.28);
    m.rotation.set(r(), r() * 6, 0);
    m.castShadow = true;
    group.add(m);
    placed += 1;
  }
  // 지하묘지에 깔린 옅은 안개
  const [fc, f] = canvas(128);
  const g = f.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(200,225,220,.55)'); g.addColorStop(1, 'rgba(200,225,220,0)');
  f.fillStyle = g; f.fillRect(0, 0, 128, 128);
  const mist = toTexture(fc, false);
  for (const [px, py, s, y] of [[590, 430, 8, 1.5], [800, 420, 7, 1.7], [690, 690, 7, 1.3], [820, 640, 6, 1.6]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: mist, transparent: true, depthWrite: false, opacity: 0.5 }));
    const [wx, wz] = at([px, py]);
    m.rotation.x = -Math.PI / 2;
    m.position.set(wx, y, wz);
    group.add(m);
  }
  return group;
}
