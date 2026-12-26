// 파티 마도사·성직자 룩: 지팡이/망치 장비로 완성. 각 룩은 { idle, attack, colours, gear(j, D, C) }.
import * as THREE from 'three';
import { add, box, cone, cylinder, sphere, torus, PAL } from '../unitParts.js';

// 마도사: 보라 망토(허리에서 퍼지는 치마), 높은 뾰족 모자+금 밴드, 오른손 나무 지팡이(파란 수정).
function mageGear(j, D, C) {
  // 보라 망토 치마+금 사시 (골반 박스 레이어)
  add(j.hips, box(D.chest * 1.7, D.chest * 1.25, D.chest * 1.05), C.robe, 0, -D.chest * 0.08, 0);
  add(j.hips, box(D.chest * 1.75, D.chest * 0.13, D.chest * 1.12), PAL.gold, 0, D.chest * 0.14, 0);

  // 보라 망토 상의 + 금 흉배 + 금 어깨 스틸 (몸통·어깨)
  add(j.torso, box(D.chest * 1.2, D.chest * 0.92, D.chest * 0.85), C.robe, 0, D.chest * 0.52, 0.01);
  add(j.torso, box(D.chest * 0.7, D.chest * 0.5, D.chest * 0.1), PAL.gold, 0, D.chest * 0.58, 0.26);
  add(j.shL, box(0.24, 0.12, 0.24), PAL.gold, 0, 0.03, 0);
  add(j.shR, box(0.24, 0.12, 0.24), PAL.gold, 0, 0.03, 0);

  // 높은 뾰족 모자 + 금 밴드 + 챙 (머리) — 마도사 특화: 높고 가늘고 각진 얼굴
  add(j.head, box(D.headR * 0.9, D.headR * 1.25, D.headR * 0.85), C.hair, 0, D.neck + D.headR * 0.45, 0);
  add(j.head, box(D.headR * 0.7, D.headR * 0.9, D.headR * 0.5), PAL.skinTan, 0, D.neck + D.headR * 0.4, D.headR * 0.25);
  add(j.head, cone(D.headR * 1.25, D.headR * 1.6, 6), C.robe, 0, D.neck + D.headR + 0.12, 0.03);
  add(j.head, torus(D.headR * 0.85, 0.028, 6, 16), PAL.gold, 0, D.neck + D.headR + 0.02, 0, -Math.PI / 2);
  add(j.head, cone(D.headR * 1.45, 0.03, 8), PAL.gold, 0, D.neck + D.headR + 0.03, 0, 0, 0, Math.PI);

  // 지팡이 (오른손): 나무 자루 + 파란 수정 (PAL.gem)
  const staff = new THREE.Group();
  add(staff, cylinder(0.025, 0.03, 0.8, 6), PAL.wood, 0, 0.37, 0);
  add(staff, cone(0.05, 0.1, 6), PAL.gem, 0, 0.88, 0);
  add(staff, sphere(0.05), PAL.gem, 0, 0.8, 0);
  j.wrR.add(staff);
}

// 성직자: 하양/크림 로브, 금 어깨 스틸, 금 관, 금발, 오른손 망치/태양 지팡이, 골반에 붉은 책.
function clericGear(j, D, C) {
  // 크림 로브 치마 + 금 사시 (골반 박스 레이어)
  add(j.hips, box(D.chest * 1.7, D.chest * 1.25, D.chest * 1.05), C.robe, 0, -D.chest * 0.08, 0);
  add(j.hips, box(D.chest * 1.75, D.chest * 0.13, D.chest * 1.12), PAL.gold, 0, D.chest * 0.14, 0);

  // 크림 로브 상의 + 금 흉배 (몸통)
  add(j.torso, box(D.chest * 1.2, D.chest * 0.92, D.chest * 0.85), C.robe, 0, D.chest * 0.52, 0.01);
  add(j.torso, box(D.chest * 0.7, D.chest * 0.5, D.chest * 0.1), PAL.gold, 0, D.chest * 0.58, 0.26);

  // 금 관 + 금발 (머리) — 성직자 특화: 담백한 각진 얼굴
  add(j.head, torus(D.headR * 0.85, 0.034, 6, 16), PAL.gold, 0, D.neck + D.headR + 0.06, 0, -Math.PI / 2);
  add(j.head, box(D.headR * 1.1, D.headR * 0.95, D.headR * 1.0), C.hair, 0, D.neck + D.headR + 0.02, 0);
  add(j.head, box(D.headR * 0.9, D.headR * 0.75, D.headR * 0.7), PAL.skinTan, 0, D.neck + D.headR * 0.55, D.headR * 0.2);

  // 금 어깨 스틸 (각진 폴곤, 양 어깨)
  add(j.shL, box(0.25, 0.12, 0.25), PAL.gold, 0, 0.03, 0);
  add(j.shR, box(0.25, 0.12, 0.25), PAL.gold, 0, 0.03, 0);

  // 망치 (오른손): 손잡이 + spiked 머릿돌
  const mace = new THREE.Group();
  add(mace, cylinder(0.025, 0.025, 0.28, 6), PAL.wood, 0, 0.06, 0);
  add(mace, sphere(0.075), PAL.gold, 0, 0.23, 0);
  add(mace, cone(0.03, 0.1, 4), PAL.gold, 0.09, 0.23, 0, 0, 0, Math.PI / 2);
  add(mace, cone(0.03, 0.1, 4), PAL.gold, -0.09, 0.23, 0, 0, 0, -Math.PI / 2);
  mace.rotation.x = 0.5;
  j.wrR.add(mace);

  // 붉은 책 (골반)
  add(j.hips, box(0.18, 0.22, 0.05), PAL.red, 0.16, 0.02, 0.21, 0, 0, 0.2);
}

export const CASTER_LOOKS = {
  mage: {
    idle: 'idleStaff',
    attack: 'cast',
    colours: { body: 0x6a4ac0, robe: 0x5a3fb0, legs: 0x2a2350, hair: PAL.hairWhite, skin: PAL.skin },
    gear: mageGear,
    chibi: true,
  },
  cleric: {
    idle: 'idleStaff',
    attack: 'cast',
    colours: { body: 0xe8e0c0, robe: 0xf4f0e4, legs: 0xb8a870, hair: PAL.hairBlond, skin: PAL.skin },
    gear: clericGear,
    chibi: true,
  },
};
