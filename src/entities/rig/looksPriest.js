// 서사 성직자 룩: 검은 수습자·잿빛 사제. 지팡이/향로 장비로 완성. 각 룩은 { idle, attack, colours, gear(j, D, C) }.
import * as THREE from 'three';
import { add, box, cone, cylinder, sphere, torus, PAL } from '../unitParts.js';

// 검은 수습자: 흑청 로브+치마, 깊은 후드, 창백한 얼굴, 초록빛 눈, 두개골 지팡이(낫).
function necromancerGear(j, D, C) {
  // 흑청 로브 치마 + 은색 허리띠 (골반 박스 레이어)
  add(j.hips, box(D.chest * 1.1, D.chest * 0.5, D.chest * 0.68), C.robe, 0, D.chest * 0.38, 0);
  add(j.hips, box(D.chest * 0.72, D.chest * 0.13, D.chest * 0.5), C.belt, 0, D.chest * 0.56, 0);

  // 로브 상의 + 은색 흉배 (몸통 박스 레이어)
  add(j.torso, box(D.chest * 1.04, D.chest * 0.92, D.chest * 0.56), C.robe, 0, D.chest * 0.52, 0.01);
  add(j.torso, box(D.chest * 0.66, D.chest * 0.46, D.chest * 0.1), C.belt, 0, D.chest * 0.58, 0.26);

  // 각진 어깨 갑옷 + 팔꿈치 무 (양쪽)
  add(j.shL, box(0.2, 0.11, 0.2), C.robe, 0, 0.02, 0);
  add(j.shR, box(0.2, 0.11, 0.2), C.robe, 0, 0.02, 0);
  add(j.elL, box(0.1, 0.08, 0.12), C.belt, 0, 0, 0);
  add(j.elR, box(0.1, 0.08, 0.12), C.belt, 0, 0, 0);

  // 깊은 후드 + 창백한 박스 얼굴 + 초록 눈 (머리)
  add(j.head, cone(0.22, 0.3, 6), C.robe, 0, D.neck + D.headR + 0.08, -0.02);
  add(j.head, box(0.19, 0.2, 0.16), C.skin, 0, D.neck + D.headR + 0.02, 0.02);
  add(j.head, box(0.05, 0.03, 0.03), C.eyes, 0.06, D.neck + D.headR + 0.04, D.headR * 0.62);
  add(j.head, box(0.05, 0.03, 0.03), C.eyes, -0.06, D.neck + D.headR + 0.04, D.headR * 0.62);

  // 두개골 낫-지팡이 (오른손): 나무 자루 + 두개골 + 휜 검은 칼날
  const staff = new THREE.Group();
  add(staff, cylinder(0.028, 0.032, 1.1, 6), PAL.wood, 0, 0.5, 0);
  add(staff, sphere(0.08), PAL.bone, 0, 1.06, 0);
  add(staff, box(0.05, 0.03, 0.03), PAL.eye, 0.03, 1.07, 0.07);
  add(staff, box(0.05, 0.03, 0.03), PAL.eye, -0.03, 1.07, 0.07);
  add(staff, cone(0.03, 0.22, 4), PAL.iron, 0.12, 1.02, 0, 0, 0, Math.PI / 2.4);
  staff.rotation.x = 0.35;
  j.wrR.add(staff);
}

// 잿빛 사제: 연보라 로브+치마, 높은 미트라, 잿빛 가면, 사슬 달린 향로, 고리 지팡이.
function ashPriestGear(j, D, C) {
  // 연보라 로브 치마 + 금 허리띠 (골반 박스 레이어)
  add(j.hips, box(D.chest * 1.1, D.chest * 0.5, D.chest * 0.68), C.robe, 0, D.chest * 0.38, 0);
  add(j.hips, box(D.chest * 0.72, D.chest * 0.13, D.chest * 0.5), PAL.gold, 0, D.chest * 0.56, 0);

  // 로브 상의 + 금 흉배 (몸통 박스 레이어)
  add(j.torso, box(D.chest * 1.04, D.chest * 0.92, D.chest * 0.56), C.robe, 0, D.chest * 0.52, 0.01);
  add(j.torso, box(D.chest * 0.66, D.chest * 0.46, D.chest * 0.1), PAL.gold, 0, D.chest * 0.58, 0.26);

  // 각진 어깨 갑옷 + 팔꿈치 무 (양쪽)
  add(j.shL, box(0.2, 0.11, 0.2), C.robe, 0, 0.02, 0);
  add(j.shR, box(0.2, 0.11, 0.2), C.robe, 0, 0.02, 0);
  add(j.elL, box(0.1, 0.08, 0.12), PAL.gold, 0, 0, 0);
  add(j.elR, box(0.1, 0.08, 0.12), PAL.gold, 0, 0, 0);

  // 높은 미트라 + 금 밴드 + 챙 + 잿빛 가면 (머리)
  add(j.head, cone(0.16, 0.4, 6), C.robe, 0, D.neck + D.headR + 0.16, 0.02);
  add(j.head, torus(0.12, 0.024, 6, 16), PAL.gold, 0, D.neck + D.headR + 0.05, 0, -Math.PI / 2);
  add(j.head, cone(0.22, 0.03, 8), C.mask, 0, D.neck + D.headR + 0.03, 0.02, 0, 0, Math.PI);
  add(j.head, box(0.14, 0.12, 0.06), C.mask, 0, D.neck + D.headR + 0.01, D.headR * 0.55);

  // 사슬 향로 (오른손): 고리 사슬 + 작은 향로 몸통
  const censer = new THREE.Group();
  add(censer, torus(0.06, 0.012, 6, 12), PAL.gold, 0, 0.18, 0, -Math.PI / 2);
  add(censer, sphere(0.055), C.robe, 0, 0.02, 0);
  add(censer, cone(0.06, 0.04, 6), C.mask, 0, -0.02, 0, 0, 0, Math.PI);
  censer.rotation.x = 0.3;
  j.wrR.add(censer);

  // 고리 지팡이 (왼손): 나무 자루 + 금 고리+수정
  const staff = new THREE.Group();
  add(staff, cylinder(0.025, 0.03, 1.05, 6), PAL.wood, 0, 0.46, 0);
  add(staff, torus(0.06, 0.02, 6, 12), PAL.gold, 0, 1.0, 0, -Math.PI / 2);
  add(staff, sphere(0.05), C.eyes, 0, 1.0, 0);
  staff.rotation.x = 0.2;
  j.wrL.add(staff);
}

export const PRIEST_LOOKS = {
  necromancer: {
    idle: 'idleStaff',
    attack: 'cast',
    colours: { robe: 0x24304a, belt: 0x8890a0, skin: 0xd8d2c4, eyes: 0x46e07a, body: 0x24304a, legs: 0x1a2030 },
    gear: necromancerGear,
  },
  ash_priest: {
    idle: 'idleStaff',
    attack: 'cast',
    chibi: true,
    colours: { robe: 0xc9b8e0, mask: 0x9a94a8, eyes: 0x8a6ad0, body: 0xc9b8e0, legs: 0x9a8cb8 },
    gear: ashPriestGear,
  },
};
