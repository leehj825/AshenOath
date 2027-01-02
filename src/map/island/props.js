// 숲·지하묘지·요새·왕좌의 구조물과 바다. 좌표는 1200px 평면도 기준.
import * as THREE from 'three';
import { at, ROAD_POINTS, MODEL_NODES, MODEL_ENDLESS } from '../worldModelLayout.js';
import { sample, REGIONS, DESERT_COAST, PX, BASE, STAIRS, hash } from './terrain.js';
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
    plank: std({ map: wood, color: 0xe0bc88 }),
    wood: std({ map: wood }), trunk: std({ map: wood, color: 0x9a7b66 }),
    leaf: std({ color: 0x4f7030 }), leaf2: std({ color: 0x73963a }), leaf3: std({ color: 0x8a8f34 }), leaf4: std({ color: 0x355628 }),
    pine: std({ color: 0x2f5a3a }), moss: std({ color: 0x556b2f }), cap: std({ color: 0xb4432f }), pale: std({ color: 0xe8dfc4 }),
    bloom: std({ color: 0xffffff }),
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
    lump: new THREE.DodecahedronGeometry(0.5),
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
  const trunks = [], leaves = [], leaves2 = [], leaves3 = [], leaves4 = [], pines = [];
  const occupied = [];
  const free = (px, py, gap) => {
    const [x, z] = at([px, py]);
    if (roadDistance(x, z) < 1 || nodeDistance(x, z) < 2) return null;
    if (occupied.some(([ox, oz, og]) => Math.hypot(x - ox, z - oz) < (gap + og) / 2)) return null;
    return [x, z];
  };
  const LABEL_SPOTS = [[290, 340]];
  const claim = (px, py, gap) => { const [x, z] = at([px, py]); occupied.push([x, z, gap]); };
  for (const st of STAIRS) {
    for (let t = 0; t <= 1.2; t += 0.25) claim(st.a[0] + (st.b[0] - st.a[0]) * t, st.a[1] + (st.b[1] - st.a[1]) * t, 1.3);
  }
  const stoneLump = (px, py, y, s, mat = M.gray) => {
    const [x, z] = at([px, py]);
    const m = add(GEO.lump, mat, x, y + s * 0.4, z, r() * 6);
    m.scale.set(s, s * (0.7 + r() * 0.5), s);
    m.rotation.x = (r() - 0.5) * 0.5;
  };
  const stick = (a, b, rad, mat) => {
    const d = b.clone().sub(a);
    const m = add(GEO.cyl, mat, 0, 0, 0);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.set(rad * 2, d.length(), rad * 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  };
  const vec = (px, py, y) => { const [x, z] = at([px, py]); return new THREE.Vector3(x, y, z); };

  // 거목: 굵은 줄기, 드러난 뿌리, 비틀린 가지 끝의 잎 뭉치
  for (const [px, py, s] of [[318, 268, 1.15], [455, 322, 1.3], [430, 150, 1.05], [262, 408, 1.1], [516, 262, 1], [476, 396, 0.95]]) {
    const y = ground(px, py), base = vec(px, py, y);
    claim(px, py, 2.6);
    const fork = base.clone().add(new THREE.Vector3((r() - 0.5) * 0.3, 1.25 * s, (r() - 0.5) * 0.3));
    stick(base, fork, 0.27 * s, M.trunk);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + r();
      stick(base.clone().setY(y + 0.4 * s), base.clone().add(new THREE.Vector3(Math.cos(a) * 0.6 * s, -0.03, Math.sin(a) * 0.6 * s)), 0.09 * s, M.trunk);
      const elbow = fork.clone().add(new THREE.Vector3(Math.cos(a) * 0.55 * s, (0.25 + r() * 0.5) * s, Math.sin(a) * 0.55 * s));
      const tip = elbow.clone().add(new THREE.Vector3(Math.cos(a + 0.6) * 0.4 * s, (0.2 + r() * 0.4) * s, Math.sin(a + 0.6) * 0.4 * s));
      stick(fork, elbow, 0.11 * s, M.trunk);
      stick(elbow, tip, 0.06 * s, M.trunk);
      if (i % 5 === 4) continue; // 한 가지는 앙상하게
      const leaf = i % 2 ? M.leaf4 : M.moss;
      for (const [dx, dy, dz, k] of [[0, 0.12, 0, 0.75], [0.25, -0.04, 0.15, 0.45], [-0.2, 0.02, -0.22, 0.4]]) {
        const m = add(GEO.box, leaf, tip.x + dx * s, tip.y + dy * s, tip.z + dz * s, r());
        m.scale.set(k * s, k * 0.62 * s, k * s);
      }
    }
  }

  // 돌 사당: 기단, 기둥, 층진 지붕, 불 켜진 문
  const shrine = (px, py, s) => {
    const y = ground(px, py);
    claim(px, py, 2.1 * s);
    box(px, py, y, 1.5 * s, 0.14, 1.3 * s, M.gray);
    box(px, py, y + 0.14, 1.15 * s, 0.12, s, M.stone);
    box(px, py - 2, y + 0.26, 0.8 * s, 0.75 * s, 0.65 * s, M.gray);
    for (const dx of [-0.46, 0.46]) shape(GEO.cyl, px + (dx * s) / PX, py + (0.3 * s) / PX, y + 0.26, 0.17 * s, 0.75 * s, 0.17 * s, M.stone);
    box(px, py, y + 0.26 + 0.75 * s, 1.25 * s, 0.14, 1.05 * s, M.stone);
    shape(GEO.cone, px, py, y + 0.4 + 0.75 * s, 1.5 * s, 0.5 * s, 1.3 * s, M.roof, Math.PI / 4);
    box(px, py - 2 + (0.33 * s) / PX, y + 0.26, 0.26 * s, 0.45 * s, 0.05, M.window);
    for (const dx of [-0.75, 0.75]) {
      shape(GEO.cyl, px + (dx * s) / PX, py + (0.65 * s) / PX, y, 0.16, 0.42, 0.16, M.stone);
      box(px + (dx * s) / PX, py + (0.65 * s) / PX, y + 0.42, 0.14, 0.16, 0.14, M.window);
    }
    for (let i = 0; i < 14; i++) stoneLump(px + (r() - 0.5) * 54 * s, py + (r() - 0.5) * 46 * s, y - 0.05, 0.08 + r() * 0.12, M.mossStone);
  };
  shrine(447, 402, 1); shrine(232, 420, 1.15); shrine(506, 150, 1); shrine(262, 476, 0.85);

  // 무너진 석벽과 기둥
  for (const [px, py] of [[284, 300], [494, 578], [196, 545], [404, 210]]) {
    const y = ground(px, py);
    claim(px, py, 2);
    for (let i = -2; i <= 2; i++) box(px + i * 9, py + (r() - 0.5) * 4, y, 0.34, 0.2 + r() * 0.6, 0.3, r() < 0.5 ? M.mossStone : M.gray, (r() - 0.5) * 0.2);
    for (const [dx, dy] of [[-22, 16], [20, 18]]) {
      const h = 0.4 + r() * 0.7;
      shape(GEO.cyl, px + dx, py + dy, y, 0.26, h, 0.26, M.stone);
      box(px + dx, py + dy, y + h, 0.34, 0.1, 0.34, M.stone);
    }
    for (let i = 0; i < 7; i++) stoneLump(px + (r() - 0.5) * 60, py + (r() - 0.5) * 40, y - 0.05, 0.1 + r() * 0.14, M.mossStone);
  }

  // 옛 묘지
  claim(340, 476, 2.2);
  for (let i = 0; i < 12; i++) {
    const px = 320 + (i % 4) * 14 + r() * 4, py = 458 + Math.floor(i / 4) * 16 + r() * 4, y = ground(px, py);
    box(px, py, y, 0.22, 0.3 + r() * 0.22, 0.09, M.gray, (r() - 0.5) * 0.35);
  }

  // 회색 바위 무더기
  for (const [px, py, s] of [[216, 352, 0.75], [388, 112, 0.9], [556, 132, 0.6], [208, 462, 0.5], [336, 214, 0.7], [522, 505, 0.55], [330, 522, 0.45]]) {
    const y = ground(px, py);
    claim(px, py, 1.8 * s + 0.6);
    stoneLump(px, py, y - 0.1, s);
    for (let i = 0; i < 6; i++) stoneLump(px + (r() - 0.5) * 44 * s, py + (r() - 0.5) * 44 * s, y - 0.05, s * (0.25 + r() * 0.4));
  }

  // 개울가 돌
  for (const [ax, ay, bx, by] of [[346, 268, 372, 330], [372, 330, 394, 398], [394, 398, 392, 450], [418, 396, 416, 458], [392, 320, 418, 396], [346, 516, 374, 526]]) {
    for (let i = 0; i < 9; i++) {
      const px = ax + ((bx - ax) * i) / 9 + (r() - 0.5) * 10, py = ay + ((by - ay) * i) / 9 + (r() - 0.5) * 8;
      stoneLump(px, py, ground(px, py) - 0.06, 0.07 + r() * 0.13, r() < 0.4 ? M.mossStone : M.gray);
    }
  }

  // 길가의 등불 기둥과 울타리
  {
    let travelled = 0, count = 0;
    for (let i = 1; i < ROAD_POINTS.length; i++) {
      const a = ROAD_POINTS[i - 1], b = ROAD_POINTS[i];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      for (let d = 0; d < len; d += 0.5, travelled += 0.5) {
        const nx = -(b.z - a.z) / len, nz = (b.x - a.x) / len, side = count % 2 ? 1 : -1;
        const x = a.x + ((b.x - a.x) * d) / len + nx * 0.7 * side, z = a.z + ((b.z - a.z) * d) / len + nz * 0.7 * side;
        const px = x / PX + 600, py = z / PX + 600, c = sample(px, py);
        if (!c || c.water || c.mat !== 'forest' || nodeDistance(x, z) < 1.8 || roadDistance(x, z) < 0.55) continue;
        if (travelled % 4 < 0.5) {
          count += 1;
          stick(vec(px, py, c.h), vec(px, py, c.h + 0.7), 0.04, M.wood);
          box(px, py, c.h + 0.7, 0.15, 0.17, 0.15, M.window);
          box(px, py, c.h + 0.87, 0.22, 0.06, 0.22, M.dark);
          occupied.push([x, z, 0.6]);
        } else if (travelled % 16 < 3) {
          stick(vec(px, py, c.h), vec(px, py, c.h + 0.32), 0.035, M.wood);
          box(px, py, c.h + 0.2, 0.42, 0.05, 0.05, M.wood, Math.atan2(-(b.z - a.z), b.x - a.x));
          occupied.push([x, z, 0.5]);
        }
      }
    }
  }

  // 쓰러진 통나무와 그루터기
  for (let i = 0; i < 300 && i >= 0; i++) {
    const px = 180 + r() * 360, py = 150 + r() * 460, c = sample(px, py);
    if (!c || c.water || c.mat !== 'forest') continue;
    const p = free(px, py, 0.8);
    if (!p || r() < 0.86) continue;
    occupied.push([p[0], p[1], 0.8]);
    if (r() < 0.5) {
      const a = r() * Math.PI, dx = Math.cos(a) * 9, dy = Math.sin(a) * 9;
      stick(vec(px - dx, py - dy, c.h + 0.11), vec(px + dx, py + dy, c.h + 0.11), 0.11, M.trunk);
    } else shape(GEO.cyl, px, py, c.h, 0.34, 0.22, 0.34, M.trunk);
  }
  for (let i = 0, planted = 0; i < 7000 && planted < 210; i++) {
    const px = 170 + r() * 830, py = 60 + r() * 600;
    const c = sample(px, py);
    if (!c || c.peak || c.water || (c.mat !== 'forest' && c.mat !== 'north')) continue;
    if (c.mat === 'north' && r() < 0.6) continue;
    if ([[-12, 0], [12, 0], [0, -12], [0, 12]].some(([dx, dy]) => (sample(px + dx, py + dy)?.h ?? -1) < c.h - 0.4)) continue;
    if (LABEL_SPOTS.some(([lx, ly]) => Math.hypot(px - lx, py - ly) < 22)) continue;
    if (Math.sin(px * 0.045) * Math.sin(py * 0.052) > 0.55) continue; // 빈터
    const p = free(px, py, 0.9);
    if (!p) continue;
    planted += 1;
    const [x, z] = p;
    occupied.push([x, z, 0.9]);
    const y = c.h, s = 0.75 + r() * 0.45;
    const conifer = r() < (px < 330 || py < 280 ? 0.65 : 0.2);
    trunks.push([x, y + 0.25 * s, z, 0.16 * s, 0.5 * s, 0.16 * s, 0]);
    if (conifer) {
      for (let k = 0; k < 3; k++) pines.push([x, y + (0.55 + k * 0.34) * s, z, (0.95 - k * 0.24) * s, 0.55 * s, (0.95 - k * 0.24) * s, Math.PI / 4]);
    } else {
      const list = [leaves, leaves2, leaves, leaves3, leaves4][(r() * 5) | 0];
      const ry = r() * 1.5;
      list.push([x, y + 0.75 * s, z, 0.85 * s, 0.55 * s, 0.85 * s, ry]);
      list.push([x + (r() - 0.5) * 0.25, y + 1.12 * s, z + (r() - 0.5) * 0.25, 0.55 * s, 0.35 * s, 0.55 * s, ry]);
      list.push([x + 0.35 * s * (r() < 0.5 ? 1 : -1), y + 0.62 * s, z + (r() - 0.5) * 0.4, 0.4 * s, 0.36 * s, 0.4 * s, ry]);
    }
  }
  inst(GEO.cyl, M.trunk, trunks);
  inst(canopy[0], M.leaf, leaves);
  inst(canopy[0], M.leaf2, leaves2);
  inst(canopy[0], M.leaf3, leaves3);
  inst(canopy[0], M.leaf4, leaves4);
  inst(GEO.cone, M.pine, pines);

  // 덤불·풀·꽃·버섯: 빈 땅을 채운다
  const bushes = [], tufts = [], blooms = [], stems = [], caps = [];
  for (let i = 0; i < 9000; i++) {
    const px = 170 + r() * 900, py = 60 + r() * 640, c = sample(px, py);
    if (!c || c.water || c.peak || (c.mat !== 'forest' && c.mat !== 'north')) continue;
    const [x, z] = at([px, py]);
    if (roadDistance(x, z) < 0.6 || nodeDistance(x, z) < 1.4) continue;
    const roll = r();
    if (roll < 0.09 && bushes.length < 330) {
      const s = 0.14 + r() * 0.16;
      bushes.push([x, c.h + s * 0.6, z, s * 2, s * 1.4, s * 2, r() * 3]);
    } else if (roll < 0.62 && tufts.length < 2600) {
      for (let k = 0; k < 3; k++) tufts.push([x + (r() - 0.5) * 0.25, c.h + 0.09, z + (r() - 0.5) * 0.25, 0.07, 0.18 + r() * 0.14, 0.07, r() * 3]);
    } else if (roll < 0.72 && blooms.length < 420) {
      for (let k = 0; k < 4; k++) blooms.push([x + (r() - 0.5) * 0.4, c.h + 0.07, z + (r() - 0.5) * 0.4, 0.07, 0.07, 0.07, r()]);
    } else if (roll > 0.985 && caps.length < 60) {
      stems.push([x, c.h + 0.08, z, 0.08, 0.16, 0.08, 0]);
      caps.push([x, c.h + 0.19, z, 0.24, 0.14, 0.24, 0]);
    }
  }
  inst(GEO.lump, M.leaf2, bushes);
  inst(GEO.cone, M.moss, tufts);
  inst(GEO.box, M.bloom, blooms.filter((_, i) => i % 3 === 0));
  inst(GEO.box, std({ color: 0xf2d24a }), blooms.filter((_, i) => i % 3 === 1));
  inst(GEO.box, std({ color: 0xc58bd8 }), blooms.filter((_, i) => i % 3 === 2));
  inst(GEO.cyl, M.pale, stems);
  inst(GEO.cone, M.cap, caps);

  // 물 위의 나무다리 (협곡, 해협): 비탈을 따라 널빤지를 깔고 말뚝과 난간을 세운다
  for (const st of STAIRS.filter((q) => q.bridge)) {
    const [ax, az] = at(st.a), [bx, bz] = at(st.b);
    const len = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(-(bz - az), bx - ax);
    const rise = st.to - st.from, width = st.w * PX, land = 0.35; // 양끝을 땅에 걸치는 길이
    const nx = -(bz - az) / len, nz = (bx - ax) / len;
    const height = (d) => st.from + rise * Math.max(0, Math.min(1, d / len));
    const part = (d, side, y, w, h, depth, mat, pitch = 0) => {
      const m = add(GEO.box, mat, ax + ((bx - ax) * d) / len + nx * side, y, az + ((bz - az) * d) / len + nz * side);
      m.scale.set(w, h, depth);
      m.rotation.set(0, yaw, pitch, 'YZX');
    };
    const pitchAt = (d) => (d > 0 && d < len ? Math.atan2(rise, len) : 0);
    for (let d = -land; d <= len + land; d += 0.19) {
      part(d, (r() - 0.5) * 0.05, height(d) - 0.035, 0.18, 0.07, width + (r() - 0.5) * 0.08, M.plank, pitchAt(d));
    }
    const slope = Math.atan2(rise, len), span = Math.hypot(len, rise), mid = (st.from + st.to) / 2;
    const posts = Math.max(2, Math.round(len / 0.65));
    for (const s of [-1, 1]) {
      const side = (s * width) / 2;
      part(len / 2, side * 0.82, mid - 0.14, span + 0.1, 0.13, 0.11, M.wood, slope); // 받침보
      part(len / 2, side, mid + 0.42, span, 0.07, 0.07, M.wood, slope); // 난간
      for (let i = 0; i <= posts; i++) {
        const d = (len * i) / posts;
        part(d, side, height(d) - 0.55, 0.11, 2.05, 0.11, M.wood);
      }
    }
  }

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
  temple(740, 478, ground(740, 478), 2, 1.3);
  temple(678, 478, ground(678, 478), 1.3, 1);
  temple(793, 560, ground(793, 560), 1.1, 1);
  temple(640, 425, BASE.crypt, 1.2, 1);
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
  box(596, 712, BASE.crypt - 0.8, 0.7, 0.4, 0.7, M.stone); // 물속 오벨리스크
  box(596, 712, BASE.crypt - 0.4, 0.34, 1.3, 0.34, M.mossStone);
  shape(GEO.cone, 596, 712, BASE.crypt + 0.9, 0.48, 0.35, 0.48, M.mossStone, Math.PI / 4);
  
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
  const FU = ground(815, 775); // 윗성 대지 높이
  // 윗성: 아랫길 쪽에 문을 낸 성벽과 본성
  for (const [a, b] of [[[752, 724], [876, 724]], [[752, 724], [752, 826]], [[876, 724], [876, 826]], [[752, 826], [797, 826]], [[833, 826], [876, 826]]]) wall(a, b, FU, 0.8);
  for (const [px, py] of [[752, 724], [876, 724], [752, 826], [876, 826]]) tower(px, py, FU, 0.9, 1.5);
  tower(797, 826, FU, 0.5, 1.2); tower(833, 826, FU, 0.5, 1.2);
  box(815, 744, FU, 2.4, 1.5, 1.2, M.fortWall); // 본성
  box(815, 744, FU + 1.5, 2.6, 0.18, 1.4, M.fortCap);
  crenels(815, 744, FU + 1.68, 2.6, 1.4, M.fortCap);
  tower(815, 736, FU + 1.5, 0.8, 0.8);
  for (const px of [792, 815, 838]) box(px, 767, FU + 0.45, 0.22, 0.42, 0.04, M.window);
  // 바깥 성곽
  const outer = [[655, 866], [628, 866], [592, 900], [592, 1000], [645, 1046]];
  for (let i = 1; i < outer.length; i++) wall(outer[i - 1], outer[i], ground(...outer[i]), 0.65);
  for (const [px, py] of [[655, 866], [592, 900], [592, 960], [645, 1046]]) tower(px, py, ground(px, py), 0.75, 1.15);
  wall([806, 1012], [806, 1072], BASE.fort, 0.65); tower(806, 1012, BASE.fort, 0.65, 1.05); tower(806, 1072, BASE.fort, 0.65, 1.05);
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
  for (const [w, mat, z] of [[0.75, M.flame, 0], [0.34, M.ember, 1.5]]) box(724, 1130 + z, -0.1, w, BASE.fort + 0.14, 0.14, mat);

  // ---------- 잿빛 왕좌 ----------
  const crystal = (px, py, y, s) => {
    const m = shape(GEO.crystal, px, py, y, s * 0.55, s, s * 0.55, M.crystal);
    m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5);
    m.castShadow = false;
  };
  const ty = ground(995, 745);
  box(995, 742, ty, 1.7, 0.35, 1.5, M.obsidian);
  box(995, 736, ty + 0.35, 1.2, 0.3, 1, M.obsidian);
  box(995, 722, ty + 0.65, 1.1, 2.6, 0.55, M.obsidian); // 왕좌 뒤 첨탑
  box(995, 722, ty + 3.25, 0.75, 1.1, 0.45, M.obsidian);
  for (const dx of [-30, 0, 30]) {
    const base = ty + (dx ? 2.2 : 4.35);
    if (dx) box(995 + dx, 722, ty, 0.42, 2.2, 0.42, M.obsidian);
    shape(GEO.cone, 995 + dx, 722, base, dx ? 0.65 : 0.95, dx ? 1.5 : 2.2, dx ? 0.65 : 0.95, M.obsidian, Math.PI / 4);
  }
  box(995, 734, ty + 0.65, 0.7, 0.9, 0.2, M.dark);
  crystal(995, 736, ty + 1.9, 1.5);
  crystal(995, 722, ty + 6.5, 0.8);
  for (const [dx, dy, h] of [[-38, -14, 2.1], [38, -14, 2.4], [-40, 30, 1.4], [40, 30, 1.5]]) {
    box(995 + dx, 745 + dy, ty - 1, 0.55, h + 1, 0.55, M.obsidian);
    shape(GEO.cone, 995 + dx, 745 + dy, ty + h, 0.75, 1, 0.75, M.obsidian, Math.PI / 4);
    crystal(995 + dx, 745 + dy, ty + h + 0.95, 0.4);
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
