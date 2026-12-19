// 권역별 로우폴리 소품 빌더 (three 렌더, 지형에 분위기 연출)
import * as THREE from 'three';
import { tileToWorld } from './grid.js';
import { tileTopY } from './mapRenderer.js';

// 타일 모서리 오프셋 (유닛 중심 가독성 확보)
const CORNERS = [
  [-0.3, -0.3],
  [0.3, -0.3],
  [-0.3, 0.3],
  [0.3, 0.3],
];

// recipe: { g: geo키, c: 색상, e?: 발광색, s?: 스케일, y?: 높이오프셋 }
const DEFS = {
  ashfield: {
    walk: [
      { g: 'cone', c: 0x4a5238, s: 0.5 }, // 죽은 풀
      { g: 'box', c: 0x55554a, s: 0.4 }, // 깨진 돌
      { g: 'cone', c: 0x3a3a3a, s: 0.4 }, // 잿더미
    ],
    block: { g: 'box', c: 0x4a3a2a, s: 1.0, y: 0.28 }, // 부서진 깃대
  },
  thornwood: {
    walk: [
      { g: 'ico', c: 0x2f4a2f, s: 0.7 }, // 가시덤불
      { g: 'ico', c: 0x3a5a3a, s: 0.6 }, // 고사풀
    ],
    block: { g: 'cyl', c: 0x3a2a1a, s: 1.0, y: 0.25 }, // 말라 죽은 나무
  },
  crypt: {
    walk: [
      { g: 'box', c: 0x888888, s: 0.55, y: 0.1 }, // 묘비
      { g: 'box', c: 0xcfc8b0, s: 0.3 }, // 뼈
    ],
    block: { g: 'cyl', c: 0xd8b060, e: 0xff8020, s: 0.55, y: 0.13 }, // 촛대
  },
  fortress: {
    walk: [
      { g: 'ico', c: 0x6a6a72, s: 0.7 }, // 잔해
      { g: 'box', c: 0x5a5a62, s: 0.5 }, // 벽돌
    ],
    block: { g: 'cyl', c: 0x7a4020, e: 0xff6020, s: 0.8, y: 0.2 }, // 불씨 화로
  },
  throne: {
    walk: [
      { g: 'box', c: 0xff4020, e: 0xff3010, s: 0.3, y: 0.08 }, // 용암 균열
      { g: 'cyl', c: 0x6a6a72, s: 0.6, y: 0.15 }, // 기둥 파편
    ],
    block: { g: 'cyl', c: 0x80808a, s: 1.2, y: 0.3 }, // 부서진 기둥
  },
};

function makeGeos() {
  return {
    box: new THREE.BoxGeometry(0.4, 0.5, 0.4),
    cone: new THREE.ConeGeometry(0.22, 0.6, 4),
    cyl: new THREE.CylinderGeometry(0.16, 0.2, 0.5, 5),
    ico: new THREE.IcosahedronGeometry(0.3, 0),
  };
}

export function buildDecor(grid, zoneId) {
  const def = DEFS[zoneId] || DEFS.ashfield;
  const group = new THREE.Group();
  const geos = makeGeos();
  const matCache = new Map();
  const disposables = [geos.box, geos.cone, geos.cyl, geos.ico];

  function mat(color, emissive) {
    const key = color + '_' + (emissive || 0);
    let m = matCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color,
        flatShading: true,
        emissive: emissive || 0,
        emissiveIntensity: emissive ? 1.4 : 0,
      });
      matCache.set(key, m);
      disposables.push(m);
    }
    return m;
  }

  function apply(part, x, y, cx, cy, tile) {
    const mesh = new THREE.Mesh(geos[part.g], mat(part.c, part.e));
    mesh.scale.setScalar(part.s || 1);
    const p = tileToWorld(x, y, tile.h);
    const top = tileTopY(tile);
    mesh.position.set(p.x + cx, top + (part.y || 0), p.z + cy);
    group.add(mesh);
  }

  for (let y = 0; y < grid.h; y++) {
    for (let x = 0; x < grid.w; x++) {
      const tile = grid.tiles[y * grid.w + x];
      if (tile.blocked) {
        apply(def.block, x, y, 0, 0, tile);
        continue;
      }
      const slot = (x * 3 + y * 5) % 4;
      if (slot !== 0) continue; // 가행 타일은 1/4 밀도만
      const corner = CORNERS[slot];
      const parts = def.walk;
      apply(parts[(x * 7 + y * 3) % parts.length], x, y, corner[0], corner[1], tile);
    }
  }

  group.userData.disposables = disposables;
  return group;
}

export default buildDecor;
