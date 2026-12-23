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

// ashfield 복합 소품: 각 프로토타입은 3개 이상의 메시를 갖춘 THREE.Group.
// part: { g, c, e?, s?, y?, ox?, oz? } — 그룹 내 상대 오프셋(ox/oz)으로 배치.
const ASHFIELD = {
  walk: [
    {
      name: 'ashMound',
      parts: [
        { g: 'ico', c: 0x3a3a3a, s: 0.9, y: 0.12 }, // 잿더미
        { g: 'cone', c: 0x4a5238, s: 0.55, y: 0.1, ox: -0.22, oz: 0.16 }, // 죽은 풀
        { g: 'box', c: 0x55554a, s: 0.45, y: 0.06, ox: 0.2, oz: -0.16 }, // 깨진 돌
      ],
    },
    {
      name: 'rubble',
      parts: [
        { g: 'box', c: 0x5a5a50, s: 0.55, y: 0.07, ox: -0.16, oz: 0.12 },
        { g: 'box', c: 0x6a6a5a, s: 0.42, y: 0.05, ox: 0.19, oz: 0.13 },
        { g: 'ico', c: 0x4a4a44, s: 0.55, y: 0.08, ox: 0.12, oz: -0.2 },
        { g: 'cone', c: 0x2a2a2a, s: 0.45, y: 0.1, ox: -0.2, oz: -0.14 },
      ],
    },
  ],
  block: [
    {
      name: 'deadTree',
      parts: [
        { g: 'cyl', c: 0x3a2a1a, s: 1.4, y: 0.35 }, // 말라 죽은 통나무
        { g: 'cone', c: 0x4a3a2a, s: 0.6, y: 0.7, ox: 0.16, oz: 0.1 }, // 마른 가지
        { g: 'cone', c: 0x4a3a2a, s: 0.5, y: 0.5, ox: -0.18, oz: -0.12 },
        { g: 'ico', c: 0x2f4a2f, s: 0.4, y: 0.85, ox: 0.1, oz: -0.16 }, // 잔존 잎
        { g: 'box', c: 0x5a5a50, s: 0.45, y: 0.06, ox: -0.22, oz: 0.18 }, // 뿌리 잔해
      ],
    },
    {
      name: 'bannerPole',
      parts: [
        { g: 'cyl', c: 0x5a4030, s: 1.3, y: 0.32 }, // 부서진 깃대
        { g: 'box', c: 0x6a2020, s: 0.5, y: 0.62, ox: 0.13, oz: 0.05 }, // 나부끼는 깃발
        { g: 'box', c: 0x4a3a2a, s: 0.3, y: 0.06, ox: 0.2, oz: -0.16 }, // 주검 위 돌
        { g: 'cone', c: 0x3a3a3a, s: 0.5, y: 0.1, ox: -0.16, oz: 0.14 }, // 잿더미
      ],
    },
  ],
};

// thornwood 복합 소품: 각 프로토타입은 3개 이상의 메시를 갖춘 THREE.Group.
// 굽은 가시나무·가시덤불·이끼 돌무더기 등 숲 분위기를 연출.
const THORNWOOD = {
  walk: [
    {
      name: 'thornBush',
      parts: [
        { g: 'cone', c: 0x2f4a2f, s: 0.5, y: 0.15 }, // 가시덤불
        { g: 'cone', c: 0x3a5a3a, s: 0.45, y: 0.12, ox: 0.18, oz: 0.1 },
        { g: 'cone', c: 0x354f35, s: 0.4, y: 0.1, ox: -0.16, oz: -0.12 },
      ],
    },
    {
      name: 'mossRock',
      parts: [
        { g: 'box', c: 0x5a5a50, s: 0.5, y: 0.08, ox: -0.12, oz: 0.1 }, // 이끼 돌
        { g: 'ico', c: 0x6a6a5a, s: 0.45, y: 0.06, ox: 0.15, oz: -0.08 },
        { g: 'cone', c: 0x4a6a3a, s: 0.4, y: 0.14, ox: 0.05, oz: 0.16 }, // 이끼
      ],
    },
    {
      name: 'fallenTwig',
      parts: [
        { g: 'cyl', c: 0x3a2a1a, s: 0.7, y: 0.08 }, // 쓰러진 가시 가시나무
        { g: 'cone', c: 0x2f4a2f, s: 0.4, y: 0.1, ox: 0.2, oz: 0.1 },
        { g: 'box', c: 0x55554a, s: 0.35, y: 0.05, ox: -0.18, oz: -0.14 },
      ],
    },
  ],
  block: [
    {
      name: 'thornTree',
      parts: [
        { g: 'cyl', c: 0x3a2a1a, s: 1.3, y: 0.35 }, // 굽은 통나무
        { g: 'cone', c: 0x2f4a2f, s: 0.8, y: 0.75 }, // 아래 수관
        { g: 'cone', c: 0x355a35, s: 0.6, y: 1.0, ox: 0.06, oz: 0.05 }, // 중간 수관
        { g: 'cone', c: 0x406a40, s: 0.45, y: 1.2, ox: -0.05, oz: -0.04 }, // 상단 수관
        { g: 'box', c: 0x5a5a50, s: 0.4, y: 0.06, ox: -0.2, oz: 0.16 }, // 뿌리 잔해
      ],
    },
    {
      name: 'thornPit',
      parts: [
        { g: 'box', c: 0x4a3a2a, s: 0.9, y: 0.25 }, // 가시 덩굴 무덤
        { g: 'cone', c: 0x3a5a3a, s: 0.5, y: 0.55, ox: 0.12, oz: 0.1 },
        { g: 'cone', c: 0x2f4a2f, s: 0.45, y: 0.5, ox: -0.14, oz: -0.1 },
        { g: 'ico', c: 0x5a5a50, s: 0.4, y: 0.1, ox: 0.18, oz: -0.16 },
      ],
    },
    {
      name: 'gnarledStump',
      parts: [
        { g: 'cyl', c: 0x4a3524, s: 1.1, y: 0.3 }, // 굵은 벌거목
        { g: 'cone', c: 0x3a2a1a, s: 0.6, y: 0.7, ox: 0.16, oz: 0.08 }, // 마른 가지
        { g: 'cone', c: 0x3a2a1a, s: 0.5, y: 0.6, ox: -0.18, oz: -0.12 },
        { g: 'box', c: 0x5a5a50, s: 0.45, y: 0.06, ox: -0.22, oz: 0.18 }, // 뿌리 잔해
      ],
    },
  ],
};

// crypt 복합 소품: 각 프로토타입은 3개 이상 메시를 갖춘 THREE.Group.
// 묘비·뼈 더미·촛대(발광) 등 지하 묘지 분위기를 연출.
const CRYPT = {
  walk: [
    {
      name: 'tombstone',
      parts: [
        { g: 'box', c: 0x888888, s: 0.7, y: 0.25 }, // 묘비 슬래브
        { g: 'box', c: 0x6a6a64, s: 0.85, y: 0.06 }, // 받침
        { g: 'box', c: 0x9a9a90, s: 0.3, y: 0.5 }, // 새겨진 십자가
      ],
    },
    {
      name: 'bonePile',
      parts: [
        { g: 'box', c: 0xcfc8b0, s: 0.35, y: 0.06, ox: -0.14, oz: 0.1 },
        { g: 'box', c: 0xdfd8c0, s: 0.3, y: 0.08, ox: 0.16, oz: -0.1 },
        { g: 'ico', c: 0xe8e0d0, s: 0.4, y: 0.1 }, // 두개골
      ],
    },
    {
      name: 'candleStand',
      parts: [
        { g: 'cyl', c: 0x4a4030, s: 0.8, y: 0.18 }, // 촛대
        { g: 'cyl', c: 0xe0d0a0, s: 0.25, y: 0.45 }, // 왁스
        { g: 'cone', c: 0xff8020, e: 0xff8020, s: 0.2, y: 0.6 }, // 발광 불꽃
      ],
    },
  ],
  block: [
    {
      name: 'mausoleum',
      parts: [
        { g: 'box', c: 0x7a7a82, s: 1.1, y: 0.25 }, // 받침대
        { g: 'cyl', c: 0x8a8a92, s: 1.2, y: 0.7 }, // 몸체
        { g: 'cone', c: 0x6a6a72, s: 0.8, y: 1.15 }, // 지붕
        { g: 'cone', c: 0x5a5a60, s: 0.4, y: 1.35 }, // 꼭대기 장식품
      ],
    },
    {
      name: 'brokenPillar',
      parts: [
        { g: 'cyl', c: 0x909098, s: 1.3, y: 0.5 }, // 기둥
        { g: 'cyl', c: 0x808088, s: 1.0, y: 1.0, ox: 0.05, oz: 0.05 }, // 상단 파편
        { g: 'box', c: 0x6a6a70, s: 0.5, y: 0.06, ox: -0.2, oz: 0.16 }, // 뿌리 잔해
        { g: 'ico', c: 0x707078, s: 0.45, y: 0.1, ox: 0.18, oz: -0.16 },
      ],
    },
    {
      name: 'boneMound',
      parts: [
        { g: 'ico', c: 0xcfc8b0, s: 0.8, y: 0.2 }, // 뼈 더미
        { g: 'box', c: 0xdfd8c0, s: 0.4, y: 0.35, ox: 0.12, oz: 0.1 },
        { g: 'box', c: 0x888888, s: 0.5, y: 0.06, ox: -0.16, oz: 0.14 }, // 주변 돌
      ],
    },
  ],
};

// fortress 복합 소품: 각 프로토타입 3개 이상 메시를 갖춘 THREE.Group.
// 부서진 성벽·쓸쓸한 기둥·무기대 등 폐허 분위기를 연출.
const FORTRESS = {
  walk: [
    {
      name: 'brokenWall',
      parts: [
        { g: 'box', c: 0x6a6a72, s: 0.5, y: 0.1, ox: -0.2, oz: 0.1 }, // 부서진 벽 하단
        { g: 'box', c: 0x5a5a62, s: 0.5, y: 0.4, ox: -0.05, oz: -0.1 }, // 벽 중단(꺾임)
        { g: 'box', c: 0x60606a, s: 0.45, y: 0.7, ox: 0.12, oz: 0.08 }, // 벽 상단 파편
        { g: 'ico', c: 0x4a4a52, s: 0.35, y: 0.05, ox: 0.22, oz: -0.16 }, // 흩어진 돌
      ],
    },
    {
      name: 'toppledPillar',
      parts: [
        { g: 'box', c: 0x70707a, s: 0.5, y: 0.08 }, // 받침
        { g: 'cyl', c: 0x80808a, s: 1.0, y: 0.18, rz: Math.PI / 2 }, // 쓰러진 기둥
        { g: 'cyl', c: 0x75757d, s: 0.7, y: 0.2, ox: 0.3, rz: Math.PI / 2 }, // 옆으로 쓰러진 파편
        { g: 'ico', c: 0x60606a, s: 0.35, y: 0.05, ox: -0.24, oz: 0.14 },
      ],
    },
    {
      name: 'weaponRack',
      parts: [
        { g: 'box', c: 0x4a3a2a, s: 0.5, y: 0.12 }, // 무기대
        { g: 'box', c: 0x8a8a90, s: 0.15, y: 0.3, ox: -0.12, rx: Math.PI / 6 }, // 꽂힌 창
        { g: 'box', c: 0x9a9aa0, s: 0.15, y: 0.3, ox: 0.12, rx: -Math.PI / 6 },
        { g: 'cyl', c: 0x5a4030, s: 0.3, y: 0.06, ox: 0.2, oz: -0.14 }, // 방패
      ],
    },
    {
      name: 'rubble',
      parts: [
        { g: 'ico', c: 0x5a5a5a, s: 0.5, y: 0.1, ox: -0.14, oz: 0.1 },
        { g: 'box', c: 0x6a6a72, s: 0.4, y: 0.06, ox: 0.16, oz: -0.1 },
        { g: 'ico', c: 0x4a4a52, s: 0.45, y: 0.08, ox: 0.1, oz: 0.16 },
      ],
    },
  ],
  block: [
    {
      name: 'brazier',
      parts: [
        { g: 'box', c: 0x2a2a30, s: 0.7, y: 0.04 }, // 바닥 판
        { g: 'cyl', c: 0x3a3a42, s: 0.9, y: 0.12 }, // 화로 몸체
        { g: 'cyl', c: 0x4a4038, s: 0.5, y: 0.3, sx: 1.2, sy: 0.6, sz: 1.2 }, // 그릇
        { g: 'cone', c: 0xff6020, e: 0xff6020, s: 0.35, y: 0.48 }, // 발광 불꽃
      ],
    },
    {
      name: 'fortWall',
      parts: [
        { g: 'box', c: 0x6a6a72, s: 1.2, y: 0.3 }, // 성벽
        { g: 'box', c: 0x5a5a62, s: 0.4, y: 0.62, ox: -0.4 }, // 성벽 마루
        { g: 'box', c: 0x5a5a62, s: 0.4, y: 0.62, ox: 0.4 },
        { g: 'ico', c: 0x4a4a52, s: 0.4, y: 0.06, ox: 0.3, oz: 0.3 }, // 흩어진 돌
      ],
    },
  ],
};

// throne 복합 소품: 각 프로토타입 3개 이상 메시를 갖춘 THREE.Group.
// 검은 바위 첨두·용암 균열·부서진 기둥 등 지옥 왕좌 분위기를 연출.
const THRONE = {
  walk: [
    {
      name: 'obsidianSpikes',
      parts: [
        { g: 'cone', c: 0x1a1a22, s: 1.0, y: 0.3, sx: 0.4, sy: 1.6, sz: 0.4 }, // 검은 바위 첨두
        { g: 'cone', c: 0x22222a, s: 1.0, y: 0.25, ox: 0.2, sx: 0.35, sy: 1.3, sz: 0.35 },
        { g: 'cone', c: 0x15151c, s: 1.0, y: 0.22, ox: -0.18, sx: 0.3, sy: 1.1, sz: 0.3 },
        { g: 'ico', c: 0x2a2a34, s: 0.4, y: 0.06, ox: 0.1, oz: 0.16 },
      ],
    },
    {
      name: 'lavaCrack',
      parts: [
        { g: 'box', c: 0xff4020, e: 0xff3010, s: 1.0, y: 0.04, sx: 1.4, sy: 0.2, sz: 0.3 }, // 용암 균열
        { g: 'box', c: 0xff5030, e: 0xff4020, s: 1.0, y: 0.04, ox: 0.3, sx: 0.6, sy: 0.2, sz: 0.25 },
        { g: 'ico', c: 0x3a3a42, s: 0.4, y: 0.05, ox: -0.2, oz: 0.1 },
      ],
    },
    {
      name: 'skullPile',
      parts: [
        { g: 'ico', c: 0xcfc8b0, s: 0.4, y: 0.1 }, // 두개골
        { g: 'ico', c: 0xdfd8c0, s: 0.35, y: 0.08, ox: 0.16, oz: 0.1 },
        { g: 'box', c: 0x888888, s: 0.45, y: 0.05, ox: -0.14, oz: -0.12 },
      ],
    },
  ],
  block: [
    {
      name: 'shatteredPillar',
      parts: [
        { g: 'cyl', c: 0x7a7a84, s: 1.1, y: 0.25, sx: 1.3, sy: 1.0, sz: 1.3 }, // 넓은 밑
        { g: 'cyl', c: 0x8a8a92, s: 1.1, y: 0.6, sx: 0.9, sy: 1.2, sz: 0.9 }, // 중간
        { g: 'cyl', c: 0x6a6a72, s: 1.1, y: 0.95, sx: 0.6, sy: 1.0, sz: 0.6 }, // 좁은 꼭대기
        { g: 'ico', c: 0x5a5a60, s: 0.4, y: 0.06, ox: 0.3, oz: -0.2 },
      ],
    },
    {
      name: 'throneSeat',
      parts: [
        { g: 'box', c: 0x3a3a42, s: 0.6, y: 0.04 }, // 받침
        { g: 'box', c: 0x2a2a34, s: 0.8, y: 0.2 }, // 왕좌 의자
        { g: 'cone', c: 0x1a1a22, s: 0.5, y: 0.5, sx: 0.6, sy: 1.4, sz: 0.3 }, // 등
        { g: 'cone', c: 0x15151c, s: 0.5, y: 0.4, ox: 0.3, sx: 0.4, sy: 1.2, sz: 0.3 },
      ],
    },
  ],
};

// 복합(THREE.Group) 소품 테마: 각 프로토타입 3개 이상 메시. 5권역 전부.
const COMPOUND = {
  ashfield: ASHFIELD,
  thornwood: THORNWOOD,
  crypt: CRYPT,
  fortress: FORTRESS,
  throne: THRONE,
};

function makeGeos() {
  return {
    box: new THREE.BoxGeometry(0.4, 0.5, 0.4),
    cone: new THREE.ConeGeometry(0.22, 0.6, 4),
    cyl: new THREE.CylinderGeometry(0.16, 0.2, 0.5, 5),
    ico: new THREE.IcosahedronGeometry(0.3, 0),
  };
}

// 결정론적 스케일 가변 ±20% (유닛 ~0.65 대비 소품 가독성)
function jitterScale(x, y) {
  const v = ((x * 5 + y * 3) % 5) / 5; // 0..0.8
  return 0.8 + v * 0.4; // 0.8..1.2
}

export function buildDecor(grid, zoneId) {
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

  // 복합 그룹: 3개 이상 메시를 갖춘 THREE.Group. 공유 geo/mat 재사용.
  function buildCompound(template, x, y, tile, corner) {
    const sub = new THREE.Group();
    const p = tileToWorld(x, y, tile.h);
    const top = tileTopY(tile);
    sub.position.set(
      p.x + (corner ? corner[0] : 0),
      top,
      p.z + (corner ? corner[1] : 0),
    );
    sub.rotation.y = ((x * 3 + y * 5) % 6) * (Math.PI / 3);
    sub.scale.setScalar(jitterScale(x, y));
    for (const part of template.parts) {
      const mesh = new THREE.Mesh(geos[part.g], mat(part.c, part.e));
      mesh.scale.setScalar(part.s || 1);
      if (part.sx || part.sy || part.sz) mesh.scale.set(part.sx || part.s, part.sy || part.s, part.sz || part.s);
      mesh.position.set(part.ox || 0, part.y || 0, part.oz || 0);
      if (part.rx) mesh.rotation.x = part.rx;
      if (part.rz) mesh.rotation.z = part.rz;
      sub.add(mesh);
    }
    group.add(sub);
    return sub;
  }

  const theme = COMPOUND[zoneId];
  const useCompound = !!theme;

  for (let y = 0; y < grid.h; y++) {
    for (let x = 0; x < grid.w; x++) {
      const tile = grid.tiles[y * grid.w + x];

      if (useCompound) {
        if (tile.blocked) {
          const t = theme.block[(x * 7 + y * 3) % theme.block.length];
          buildCompound(t, x, y, tile, null);
          continue;
        }
        const slot = (x * 3 + y * 5) % 4;
        if (slot !== 0) continue; // 가행 타일은 1/4 밀도만
        const t = theme.walk[(x * 7 + y * 3) % theme.walk.length];
        buildCompound(t, x, y, tile, CORNERS[slot]);
        continue;
      }

      const def = DEFS[zoneId] || DEFS.ashfield;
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
