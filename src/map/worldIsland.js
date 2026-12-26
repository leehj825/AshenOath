// worldIsland.js — pure deterministic height field + voxel island renderer (M23 / 203b)
import * as THREE from 'three';
import { getWorldTex } from './worldTextures.js';
import { WORLD_SCALE as K, WORLD_CZ, zoneCenter, NODE_FLAT_R, RIVER_PATH, LAVA_PATH, polyDist, roadDist, nearestNodeDist, nearestLandmarkDist } from './worldLayout.js';

export const ISLAND_BOUNDS = { minX: -16 * K, maxX: 16 * K, minZ: -9.5 * K, maxZ: 7 * K };
export const VOXEL = 0.3; // 지형 복셀 한 변

const CZ = WORLD_CZ; // island centre z

const smoothstep = (e0, e1, x) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

const hash2 = (ix, iz) => {
  const v = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
}
function fbm(x, z) {
  return (vnoise(x, z) * 0.55 + vnoise(x * 2.1 + 7.3, z * 2.1 - 3.1) * 0.3 + vnoise(x * 4.3 - 5.2, z * 4.3 + 9.7) * 0.15);
}
export { fbm };

// 해안선 지표: 1 이하면 육지. 덩어리진 곡선 윤곽 + 만(bay)
function coastMetric(x, z) {
  const u = x / (15.6 * K);
  const v = (z - CZ) / (7.9 * K);
  let m = Math.pow(Math.abs(u), 2.4) + Math.pow(Math.abs(v), 2.4);
  m += (fbm((x / K) * 0.2 + 3.1, (z / K) * 0.2 - 1.7) - 0.5) * 1.5;
  m += (vnoise((x / K) * 0.6, (z / K) * 0.6) - 0.5) * 0.22;
  const xs = x / K, zs = z / K;
  m += 0.2 * Math.sin(xs * 0.5 + 1.0) + 0.12 * Math.sin(xs * 1.2 + zs * 0.8) + 0.1 * Math.sin(zs * 0.9 + xs * 0.3);
  // 노드·지표 주변은 반드시 육지
  const near = Math.min(nearestNodeDist(x, z), nearestLandmarkDist(x, z) - 0.8);
  m -= 1.2 * (1 - smoothstep(3, 6, near));
  return m;
}

function inLand(x, z) {
  return coastMetric(x, z) <= 1;
}

const ZONE_AMP = [0.8, 1.5, 0.7, 1.3, 2.0];
function zoneWeights(x, z, sigma) {
  const w = [];
  let tot = 0;
  for (let i = 0; i < 5; i += 1) {
    const c = zoneCenter(i);
    const d2 = (x - c[0]) * (x - c[0]) + (z - c[1]) * (z - c[1]);
    const v = Math.exp(-d2 / (2 * sigma * sigma));
    w.push(v);
    tot += v;
  }
  return w.map(v => v / (tot || 1));
}

function islandHeight(x, z) {
  const m = coastMetric(x, z);
  if (m > 1) return null;
  const dn = nearestNodeDist(x, z);
  const dl = nearestLandmarkDist(x, z);
  const dr = roadDist(x, z);
  const dRiver = polyDist(x, z, RIVER_PATH);
  const dLava = polyDist(x, z, LAVA_PATH);

  // 구릉·고원: 노이즈를 smoothstep으로 눌러 평평한 윗면과 절벽을 만든다
  const w = zoneWeights(x, z, 3.2 * K);
  let amp = 0;
  for (let i = 0; i < 5; i += 1) amp += w[i] * ZONE_AMP[i];
  const n = fbm((x / K) * 0.28 + 11.3, (z / K) * 0.28 + 4.7);
  let h = amp * smoothstep(0.38, 0.62, n);
  h += 0.22 * (vnoise(x * 1.3, z * 1.3) - 0.5); // 잔 요철

  // 해안: 가장자리로 갈수록 낮아져 모래 해변
  h *= 1 - smoothstep(0.7, 0.96, m);
  if (m > 0.92) h = -0.2;

  // 노드 터, 지표 터, 길은 평평하게
  h *= smoothstep(0, 1.7, dn - NODE_FLAT_R);
  h *= smoothstep(0, 1.6, dl - 1.5);
  h *= smoothstep(0.45, 1.5, dr);

  // 강·용암 바닥
  const carved = 1 - Math.max(smoothstep(1.7, 0.5, dRiver), smoothstep(1.5, 0.45, dLava));
  h *= carved;
  if (dRiver < 0.55 || dLava < 0.5) h = Math.min(h, -0.12);

  if (dn <= NODE_FLAT_R) return 0;
  const q = Math.round(h / 0.15) * 0.15;
  return Math.max(-0.2, Math.min(2.4, Math.round(q * 100) / 100));
}

export { islandHeight };

const ZONE_COLORS = [0x7ab84e, 0x3d6b3a, 0x9a9da0, 0xd2a455, 0x5a2a24].map(c => new THREE.Color(c));
const ZONE_SHADES = [0x4e7d34, 0x1e3a22, 0x6e7276, 0xa67c33, 0x241312].map(c => new THREE.Color(c));
const ROCK = new THREE.Color(0x77736c);
const SAND = new THREE.Color(0xc2b280);
const WET = new THREE.Color(0x4a5a58);
const LAVA = new THREE.Color(0xb23a14);
const BODY = new THREE.Color(0x4a3b30);

export function buildWorldIsland(disposables) {
  const terrain = new THREE.Group();
  terrain.name = 'worldTerrain';
  const root = new THREE.Group();
  root.name = 'worldIsland';

  const step = VOXEL;
  const cells = [];
  const key = (ix, iz) => ix + ',' + iz;
  const map = new Map();
  for (let ix = 0; ix * step + ISLAND_BOUNDS.minX < ISLAND_BOUNDS.maxX; ix += 1) {
    for (let iz = 0; iz * step + ISLAND_BOUNDS.minZ < ISLAND_BOUNDS.maxZ; iz += 1) {
      const cx = ISLAND_BOUNDS.minX + (ix + 0.5) * step;
      const cz = ISLAND_BOUNDS.minZ + (iz + 0.5) * step;
      const h = islandHeight(cx, cz);
      if (h === null) continue;
      const c = { x: cx, z: cz, h, ix, iz, ed: 0 };
      cells.push(c);
      map.set(key(ix, iz), c);
    }
  }
  // 해안에서 안쪽으로의 거리(칸): 섬 밑동을 뾰족하게 만든다
  let frontier = [];
  for (const c of cells) {
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => !map.has(key(c.ix + dx, c.iz + dz)));
    if (edge) { c.ed = 1; frontier.push(c); }
  }
  while (frontier.length) {
    const next = [];
    for (const c of frontier) {
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const o = map.get(key(c.ix + dx, c.iz + dz));
        if (o && o.ed === 0) { o.ed = c.ed + 1; next.push(o); }
      }
    }
    frontier = next;
  }

  const topCol = (x, z, h) => {
    const w = zoneWeights(x, z, 2.0 * K);
    // 권역별 base/shade를 노이즈 패치로 섞어 부드럽게 블렌딩
    const n2 = fbm(x * 0.22 + 17.3, z * 0.22 - 4.1);
    const base = new THREE.Color(0, 0, 0);
    const shade = new THREE.Color(0, 0, 0);
    for (let i = 0; i < 5; i += 1) {
      base.r += ZONE_COLORS[i].r * w[i]; base.g += ZONE_COLORS[i].g * w[i]; base.b += ZONE_COLORS[i].b * w[i];
      shade.r += ZONE_SHADES[i].r * w[i]; shade.g += ZONE_SHADES[i].g * w[i]; shade.b += ZONE_SHADES[i].b * w[i];
    }
    const c = base.lerp(shade, Math.max(0, Math.min(1, (n2 - 0.35) / 0.3)));
    const n = fbm(x * 0.35 + 2, z * 0.35 + 8);
    c.multiplyScalar(0.85 + n * 0.3);
    const dLava = polyDist(x, z, LAVA_PATH);
    if (dLava < 1.1) return c.lerp(LAVA, 0.85);
    const lavaGlow = smoothstep(2.2, 0.4, dLava);
    if (lavaGlow > 0) c.lerp(LAVA, lavaGlow * 0.7);
    if (h < -0.05) return c.lerp(SAND, 0.65);
    if (h < 0.01 && polyDist(x, z, RIVER_PATH) < 1.1) return c.lerp(WET, 0.5);
    if (h > 1.0) c.lerp(ROCK, Math.min(0.7, (h - 1.0) * 0.45));
    return c;
  };

  const TILE = 3; // 텍스처 한 장이 덮는 월드 길이
  const CLASSES = ['ash', 'thorn', 'crypt', 'ember', 'throne', 'floor'];
  const classOf = (x, z, h) => {
    if (h < -0.05 || (h < 0.01 && polyDist(x, z, RIVER_PATH) < 1.1)) return 5;
    const w = zoneWeights(x, z, 2.0 * K);
    let bi = 0;
    for (let i = 1; i < 5; i += 1) if (w[i] > w[bi]) bi = i;
    return bi;
  };
  const WHITE = new THREE.Color(1, 1, 1);
  // 텍스처가 복셀마다 반복되지 않도록 월드 좌표 기준 UV 오프셋을 인스턴스 속성으로 준다
  const makeMat = (texName, withTex) => {
    const mat = new THREE.MeshStandardMaterial({ flatShading: true, map: withTex ? getWorldTex(texName) : null });
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 uvOff;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = uvOff + uv * ' + (step / TILE).toFixed(5) + ';\n#endif');
    };
    return mat;
  };
  const groups = CLASSES.map(() => []);
  for (const c of cells) groups[classOf(c.x, c.z, c.h)].push(c);

  const topGeoBase = new THREE.BoxGeometry(step, 0.12, step);
  const bodyGeoBase = new THREE.BoxGeometry(step, 1, step);
  const m = new THREE.Matrix4();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  const qt = new THREE.Quaternion();
  const col = new THREE.Color();
  const tops = [];
  const topGroup = new THREE.Group();
  topGroup.name = 'islandTop';
  const body = new THREE.InstancedMesh(bodyGeoBase.clone(), makeMat('wall', true), cells.length);
  body.name = 'islandBody';
  const bodyOff = new Float32Array(cells.length * 2);
  let bi = 0;
  CLASSES.forEach((cn, gi) => {
    const list = groups[gi];
    if (!list.length) return;
    const geo = topGeoBase.clone();
    const off = new Float32Array(list.length * 2);
    const top = new THREE.InstancedMesh(geo, makeMat(gi === 5 ? 'floor' : cn, true), list.length);
    top.name = 'islandTop-' + cn;
    list.forEach((cell, i) => {
      const { x, z, h, ed } = cell;
      p.set(x, h, z); s.set(1, 1, 1); m.compose(p, qt, s);
      top.setMatrixAt(i, m);
      off[i * 2] = (x - step / 2) / TILE; off[i * 2 + 1] = (z - step / 2) / TILE;
      // 텍스처가 이미 색을 가지므로 틴트는 약하게
      const base = topCol(x, z, h);
      col.copy(WHITE).lerp(base.clone().multiplyScalar(1.5), gi === 5 ? 0.7 : 0.45).multiplyScalar(0.94 + hash2(x * 9, z * 9) * 0.1);
      top.setColorAt(i, col);

      const bottom = -0.9 - Math.min(ed - 1, 9) * 0.3;
      const bh = Math.max(0.1, h - 0.06 - bottom);
      p.set(x, bottom + bh / 2, z); s.set(1, bh, 1); m.compose(p, qt, s);
      body.setMatrixAt(bi, m);
      bodyOff[bi * 2] = (x - step / 2) / TILE + z * 0.37; bodyOff[bi * 2 + 1] = (z - step / 2) / TILE;
      col.copy(base).lerp(BODY, 0.65).multiplyScalar(0.7);
      body.setColorAt(bi, col);
      bi += 1;
    });
    geo.setAttribute('uvOff', new THREE.InstancedBufferAttribute(off, 2));
    top.instanceMatrix.needsUpdate = true;
    if (top.instanceColor) top.instanceColor.needsUpdate = true;
    tops.push(top);
    topGroup.add(top);
  });
  body.count = bi;
  body.geometry.setAttribute('uvOff', new THREE.InstancedBufferAttribute(bodyOff, 2));
  body.instanceMatrix.needsUpdate = true;
  if (body.instanceColor) body.instanceColor.needsUpdate = true;
  root.add(topGroup, body);
  terrain.add(root);
  for (const t of tops) disposables.push(t, t.geometry, t.material);
  disposables.push(body, body.geometry, body.material, topGeoBase, bodyGeoBase);
  return terrain;
}
