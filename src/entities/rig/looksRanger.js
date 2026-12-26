// 파티 광전 룩: 드워프(두 손 망치)·궁수(곡궁). 각 룩은 { idle, attack, colours, dims?, gear(j, D, C) }.
import * as THREE from 'three';
import { add, box, cone, cylinder, sphere, torus, PAL } from '../unitParts.js';

// 드워프: 뿔 달린 철 투구, 큰 빨간 수염/턱수염, 가죽 앞치마+금 버클, 오른손 두 손 망치.
function dwarfGear(j, D, C) {
  // 뿔 달린 철 투구 + 빨간 수염 (머리) — 드워프 특화: 짧은 넓은 각진 얼굴
  add(j.head, box(D.headR * 1.4, D.headR * 0.85, D.headR * 1.0), PAL.iron, 0, D.neck + D.headR, 0);
  add(j.head, box(D.headR * 1.3, D.headR * 0.5, D.headR * 0.9), PAL.skinTan, 0, D.neck + D.headR * 0.5, D.headR * 0.15);
  add(j.head, cone(0.05, 0.22, 4), PAL.iron, D.headR * 0.55, D.neck + D.headR + 0.1, 0, 0, 0, 0.7);
  add(j.head, cone(0.05, 0.22, 4), PAL.iron, -D.headR * 0.55, D.neck + D.headR + 0.1, 0, 0, 0, -0.7);
  // 큰 코 (드워프)
  add(j.head, box(D.headR * 0.3, D.headR * 0.25, D.headR * 0.35), PAL.skinTan, 0, D.neck + D.headR * 0.55, D.headR * 0.95);
  add(j.head, cone(0.17, 0.3, 5), C.beard, 0, D.neck + D.headR - 0.04, 0.1, 0.35, 0, 0);
  add(j.head, box(0.24, 0.05, 0.07), C.beard, 0, D.neck + D.headR + 0.03, 0.15);

  // 가죽 앞치마 + 금 버클 + 허리띠 (몸통)
  add(j.torso, box(D.chest * 1.08, D.chest * 0.96, D.chest * 0.58), C.body, 0, D.chest * 0.52, 0.01);
  add(j.torso, box(D.chest * 0.82, D.chest * 0.72, 0.05), PAL.leather, 0, D.chest * 0.42, 0.27, 0.12, 0, 0);
  add(j.torso, box(0.09, 0.09, 0.05), PAL.gold, 0, D.chest * 0.56, 0.29);
  add(j.torso, cylinder(0.19, 0.19, 0.07, 8), PAL.gold, 0, 0.04, 0);

  // 철 어깨 갑옷 (각진 폴곤, 양 어깨)
  add(j.shL, box(0.28, 0.13, 0.28), PAL.iron, 0, 0.03, 0);
  add(j.shR, box(0.28, 0.13, 0.28), PAL.iron, 0, 0.03, 0);

  // 허벅지 갑옷 (고환 tasset, 양쪽)
  add(j.hips, box(0.24, 0.17, 0.22), PAL.iron, 0.12, -0.05, 0.02);
  add(j.hips, box(0.24, 0.17, 0.22), PAL.iron, -0.12, -0.05, 0.02);

  // 철 전완 갑옷 (vambrace)
  add(j.elL, box(0.23, 0.16, 0.23), PAL.iron, 0, -0.08, 0);
  add(j.elR, box(0.23, 0.16, 0.23), PAL.iron, 0, -0.08, 0);

  // 두 손 망치 (오른손): 나무 자루 + 철 머릿돌
  const hammer = new THREE.Group();
  add(hammer, cylinder(0.03, 0.035, 0.44, 6), PAL.wood, 0, 0.09, 0);
  add(hammer, cylinder(0.1, 0.1, 0.2, 6), PAL.iron, 0, 0.34, 0, Math.PI / 2, 0, 0);
  add(hammer, cone(0.11, 0.14, 6), PAL.iron, 0.15, 0.34, 0, 0, 0, Math.PI / 2);
  add(hammer, cone(0.11, 0.14, 6), PAL.iron, -0.15, 0.34, 0, 0, 0, -Math.PI / 2);
  hammer.rotation.x = 0.5;
  j.wrR.add(hammer);
}

// 궁수: 녹색 긴 무릎옷+후드, 금발, 가죽 무릎 보호대, 등 뒤 화살통, 왼손 긴 곡궁(토러스+사발).
function archerGear(j, D, C) {
  // 금발 + 녹색 후드 (머리) — 궁수 특화: 가늘고 긴 얼굴
  add(j.head, box(D.headR * 0.95, D.headR * 1.15, D.headR * 0.85), C.hair, 0, D.neck + D.headR, 0);
  add(j.head, box(D.headR * 0.8, D.headR * 0.95, D.headR * 0.55), PAL.skinTan, 0, D.neck + D.headR * 0.6, D.headR * 0.25);
  add(j.head, cone(0.24, 0.26, 6), C.hood, 0, D.neck + D.headR + 0.03, -0.03, 0.35, 0, 0);

  // 녹색 긴 무릎옷 (몸통)
  add(j.torso, box(D.chest * 1.08, D.chest * 1.0, D.chest * 0.6), C.body, 0, D.chest * 0.55, 0.01);
  add(j.torso, box(D.chest * 0.96, D.chest * 0.5, D.chest * 0.56), C.body, 0, -D.chest * 0.12, 0.01);
  add(j.torso, cylinder(0.19, 0.19, 0.06, 8), PAL.leather, 0, 0.04, 0);

  // 가죽 어깨 보호대 (양 어깨)
  add(j.shL, box(0.25, 0.12, 0.25), PAL.leather, 0, 0.03, 0);
  add(j.shR, box(0.25, 0.12, 0.25), PAL.leather, 0, 0.03, 0);

  // 가죽 무릎 보호대 (다리)
  add(j.kneeL, cylinder(0.15, 0.14, 0.14, 6), PAL.leather, 0, -0.02, 0);
  add(j.kneeR, cylinder(0.15, 0.14, 0.14, 6), PAL.leather, 0, -0.02, 0);

  // 허벅지 갑옷 (고환 tasset, 양쪽)
  add(j.hips, box(0.24, 0.17, 0.22), PAL.leather, 0.12, -0.05, 0.02);
  add(j.hips, box(0.24, 0.17, 0.22), PAL.leather, -0.12, -0.05, 0.02);

  // 가죽 전완 갑옷 (vambrace)
  add(j.elL, box(0.22, 0.15, 0.22), PAL.leather, 0, -0.08, 0);
  add(j.elR, box(0.22, 0.15, 0.22), PAL.leather, 0, -0.08, 0);

  // 등 뒤 화살통 + 화살 (몸통 뒤 -z)
  add(j.torso, cylinder(0.06, 0.06, 0.5, 6), PAL.wood, 0.1, D.chest * 0.4, -0.24, 0.3, 0, 0);
  add(j.torso, cylinder(0.012, 0.012, 0.5, 4), PAL.steel, 0.1, D.chest * 0.62, -0.24, 0.3, 0, 0);
  add(j.torso, cone(0.03, 0.08, 3), PAL.steel, 0.1, D.chest * 0.9, -0.24, 0.3, 0, 0);

  // 긴 곡궁 (왼손): 토러스 호 + 사발
  const bow = new THREE.Group();
  add(bow, torus(0.32, 0.03, 6, 16, Math.PI), PAL.wood, 0, 0, 0);
  add(bow, cylinder(0.008, 0.008, 0.64, 4), PAL.white, 0, 0, 0, 0, 0, Math.PI / 2);
  j.wrL.add(bow);
}

export const RANGER_LOOKS = {
  dwarf: {
    idle: 'idle',
    attack: 'slashHeavy',
    chibi: true,
    dims: { shin: 0.24, thigh: 0.24, shoulderHalf: 0.27, headR: 0.19 },
    colours: { body: 0x7a5a34, legs: 0x3a3028, beard: PAL.hairRed },
    gear: dwarfGear,
  },
  archer: {
    idle: 'idle',
    attack: 'shoot',
    chibi: true,
    dims: { shoulderHalf: 0.19, headR: 0.20 },
    colours: { body: 0x3f7a4a, legs: 0x3a3028, hood: 0x2f5a38, hair: PAL.hairBlond },
    gear: archerGear,
  },
};
