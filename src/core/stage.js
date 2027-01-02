// 컷신 무대: 전투맵과 같은 타일로 쌓은 성벽과 성당 지하 (three)
// 좌표는 컷신 좌표(x, z)이며 배우가 서는 바닥이 y=0이다.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { createGrid, setTile } from '../map/grid.js';
import { buildMap, disposeMap, tileTopY } from '../map/mapRenderer.js';
import { buildDecor } from '../map/decor.js';

const W = 19, D = 15, OX = 9, OZ = 9; // 타일 (tx, ty) = (x + OX, z + OZ)
const FLOOR_Y = tileTopY({ h: 0 });
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

function stageGrid(fill) {
  const grid = createGrid(W, D);
  for (let ty = 0; ty < D; ty++) {
    for (let tx = 0; tx < W; tx++) setTile(grid, tx, ty, fill(tx - OX, ty - OZ));
  }
  return grid;
}

// 성벽 위 돌바닥, 낮은 흉벽, 양쪽 망루, 그 너머의 불타는 아랫도시
export function rampartTile(x, z) {
  if (x >= 7 || x <= -7) {
    if (z >= -4 && z <= -2) return { type: 'wall', h: z === -3 && Math.abs(x) === 8 ? 7 : 6 }; // 망루
  }
  if (z === -3) return { type: 'stone', h: x % 2 === 0 ? 2 : 1 }; // 흉벽
  if (z === -4) return { type: 'floor', h: -1 }; // 성벽 바로 아래는 비워 흉벽이 드러나게
  if (z === -2 && Math.abs(x) === 4) return { type: 'stone', h: 0, fire: true };
  if (z < -3) {
    const r = hash((x + 20) * 7 + (z + 20) * 31);
    if (r < 0.2) return { type: 'wall', h: 1 + Math.floor(r * 20) }; // 무너진 집
    if (r < 0.27) return { type: 'ruin', h: -1, fire: true }; // 불길
    return { type: r < 0.6 ? 'ruin' : 'floor', h: -1 };
  }
  if (Math.abs(x) >= 8 && hash(x * 13 + z * 5) < 0.45) return { type: 'ruin', h: 1 };
  return { type: 'stone', h: 0 };
}

// 성당 지하: 높은 뒷벽과 기둥, 불씨 등불을 올린 제단
export function cryptTile(x, z) {
  if (z <= -6) return { type: 'wall', h: 7 };
  if (z === -5) return { type: 'wall', h: x % 4 === 0 ? 7 : 5 };
  if (Math.abs(x) >= 8) return { type: 'wall', h: z <= 0 ? 4 : 1 };
  if (z === -3 && x === 0) return { type: 'stone', h: 2, fire: true }; // 불씨 제단
  if (z >= -4 && z <= -2 && Math.abs(x) <= 1) return { type: 'ruin', h: 1 };
  if (z === -3 && Math.abs(x) === 4) return { type: 'wall', h: 6 }; // 기둥
  if (z === -2 && Math.abs(x) === 5) return { type: 'stone', h: 0, fire: true };
  if (z === -4 && Math.abs(x) >= 5) return { type: 'water', h: 0 };
  return { type: (x + z) % 5 === 0 ? 'ruin' : 'floor', h: 0 };
}

const LOOKS = {
  ramparts: {
    tile: rampartTile, decor: null, fog: 0x2a1620, density: 0.032,
    sky: ['#12122e', '#3a1a30', '#b84a1a'],
    lights: [[-4, 1.4, -2, 0xff8844, 10], [4, 1.4, -2, 0xff8844, 10], [0, 1.5, -7, 0xff5522, 18]],
    moon: true, sparks: { color: 0xff8c3a, count: 110, top: 6 },
  },
  crypt: {
    tile: cryptTile, decor: 'crypt', fog: 0x0a0c16, density: 0.045,
    sky: ['#05060c', '#0a0c18', '#141020'],
    lights: [[0, 2.2, -2.6, 0xffb050, 16], [-5, 1.3, -2, 0xff8844, 8], [5, 1.3, -2, 0xff8844, 8]],
    moon: false, sparks: { color: 0xffc070, count: 45, top: 4 },
  },
};

function skyTexture([a, b, c]) {
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildStage(name, parent, scene) {
  const look = LOOKS[name];
  if (!look) return null;
  const group = new THREE.Group();
  const owned = [];
  const keep = (x) => { owned.push(x); return x; };

  const grid = stageGrid(look.tile);
  const tiles = new THREE.Group();
  const map = buildMap(grid);
  tiles.add(map);
  const decor = look.decor ? buildDecor(grid, look.decor) : null;
  if (decor) {
    // 배우들이 서고 걷는 가운데는 비운다
    for (const prop of [...decor.children]) {
      const x = prop.position.x / CONFIG.TILE - OX, z = prop.position.z / CONFIG.TILE - OZ;
      if (Math.abs(x) <= 6 && z >= -1.5) decor.remove(prop);
    }
    tiles.add(decor);
  }

  // 화로: 검은 그릇과 불꽃
  const bowlGeo = keep(new THREE.CylinderGeometry(0.18, 0.13, 0.16, 6));
  const bowlMat = keep(new THREE.MeshStandardMaterial({ color: 0x2a2a30, flatShading: true }));
  const flameGeo = keep(new THREE.ConeGeometry(0.14, 0.34, 6));
  const flameMat = keep(new THREE.MeshBasicMaterial({ color: 0xffa040 }));
  grid.tiles.forEach((tile, i) => {
    if (!tile.fire) return;
    const x = (i % W) * CONFIG.TILE, z = Math.floor(i / W) * CONFIG.TILE, y = tileTopY(tile);
    const bowl = new THREE.Mesh(bowlGeo, bowlMat);
    bowl.position.set(x, y + 0.08, z);
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(x, y + 0.32, z);
    tiles.add(bowl, flame);
  });
  tiles.position.set(-OX * CONFIG.TILE, -FLOOR_Y, -OZ * CONFIG.TILE);
  group.add(tiles);

  for (const [x, y, z, color, power] of look.lights) {
    const light = new THREE.PointLight(color, power, 14, 1.5);
    light.position.set(x, y, z);
    group.add(light);
  }

  if (look.moon) {
    const moon = new THREE.Mesh(keep(new THREE.SphereGeometry(2.2, 20, 16)), keep(new THREE.MeshBasicMaterial({ color: 0xe8e4d8, fog: false })));
    moon.position.set(8, 6.5, -30);
    group.add(moon);
    // 멀리 선 폐허 탑 실루엣
    const dark = keep(new THREE.MeshLambertMaterial({ color: 0x1c1622 }));
    const glow = keep(new THREE.MeshBasicMaterial({ color: 0xff9a3a }));
    const windowGeo = keep(new THREE.PlaneGeometry(0.35, 0.5));
    [6, 4, 8, 3, 5, 7, 4, 6, 5].forEach((h, i) => {
      const x = -17 + i * 4.2, z = -17 - (i % 3) * 3, w = 2 + (i % 3);
      const tower = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h + 3, w)), dark);
      tower.position.set(x, h / 2 - 2, z);
      group.add(tower);
      if (i % 2 === 0) {
        const win = new THREE.Mesh(windowGeo, glow);
        win.position.set(x, h * 0.5, z + w / 2 + 0.02);
        group.add(win);
      }
    });
  }

  // 떠오르는 불씨
  const { count, top, color } = look.sparks;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (hash(i * 3) - 0.5) * 18;
    pos[i * 3 + 1] = hash(i * 3 + 1) * top;
    pos[i * 3 + 2] = -8 + hash(i * 3 + 2) * 10;
  }
  const geo = keep(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  group.add(new THREE.Points(geo, keep(new THREE.PointsMaterial({ color, size: 0.08, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }))));

  let sky = null;
  if (scene) {
    sky = skyTexture(look.sky);
    scene.background = sky;
    scene.fog = new THREE.FogExp2(look.fog, look.density);
  }
  parent.add(group);

  let tick = 0;
  const timer = setInterval(() => {
    tick++;
    const a = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      a[i * 3 + 1] += 0.025;
      a[i * 3] += Math.sin(tick * 0.11 + i) * 0.006;
      if (a[i * 3 + 1] > top) a[i * 3 + 1] = 0;
    }
    geo.attributes.position.needsUpdate = true;
  }, 120);

  function dispose() {
    clearInterval(timer);
    parent.remove(group);
    disposeMap(map);
    for (const d of decor?.userData.disposables ?? []) d.dispose();
    for (const o of owned) o.dispose();
    sky?.dispose();
  }
  return { group, dispose };
}
