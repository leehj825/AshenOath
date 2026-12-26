// 파티 영웅 룩: 관절 인물을 장비로 완성. 각 룩은 { idle, attack, colours, dims?, gear(j, D, C) }.
import * as THREE from 'three';
import { add, box, cone, cylinder, sphere, torus, PAL } from '../unitParts.js';

// 전사: 푸른 갑옷, 철 다리. 강철 투구+붉은 깃, 가슴판+금테+허리띠, 양어깨 갑옷, 붉은 망토, 오른손 검, 왼손 방패.
function warriorGear(j, D, C) {
  // 강철 투구 + 붉은 깃 (머리)
  add(j.head, cone(0.23, 0.22, 6), PAL.steel, 0, D.neck + D.headR + 0.02, 0);
  add(j.head, cone(0.04, 0.32, 4), PAL.red, 0, D.neck + D.headR + 0.14, -0.07, -0.5, 0, 0);
  // 투사 특화: 넓고 각진 턱 (정사각형 얼굴)
  add(j.head, box(D.headR * 1.25, D.headR * 0.45, D.headR * 1.05), PAL.skinTan, 0, D.neck + D.headR * 0.55, 0.03);
  add(j.head, box(D.headR * 0.9, D.headR * 0.18, D.headR * 0.5), PAL.steel, 0, D.neck + D.headR * 0.35, D.headR * 0.7);

  // 가슴판 + 금테 + 허리띠 (몸통)
  add(j.torso, box(D.chest * 1.16, D.chest * 0.92, D.chest * 0.64), C.body, 0, D.chest * 0.55, 0.01);
  add(j.torso, torus(0.19, 0.028, 6, 16), PAL.gold, 0, D.chest * 0.62, 0.05, -Math.PI / 2);
  add(j.torso, cylinder(0.2, 0.2, 0.07, 8), PAL.gold, 0, 0.04, 0);
  add(j.torso, box(0.08, 0.06, 0.05), PAL.gold, 0, 0.05, 0.21);

  // 강철 어깨 갑옷 (각진 폴곤)
  add(j.shL, box(0.27, 0.13, 0.27), PAL.steel, 0, 0.03, 0);
  add(j.shR, box(0.27, 0.13, 0.27), PAL.steel, 0, 0.03, 0);

  // 겹쳐진 흉부 갑판 (두 번째 철판)
  add(j.torso, box(D.chest * 1.02, D.chest * 0.6, D.chest * 0.5), PAL.iron, 0, D.chest * 0.28, 0.03);

  // 허벅지 갑옷 (고환 tasset, 양쪽)
  add(j.hips, box(0.24, 0.17, 0.22), PAL.steel, 0.12, -0.05, 0.02);
  add(j.hips, box(0.24, 0.17, 0.22), PAL.steel, -0.12, -0.05, 0.02);

  // 강철 전완 갑옷 (vambrace)
  add(j.elL, box(0.23, 0.16, 0.23), PAL.steel, 0, -0.08, 0);
  add(j.elR, box(0.23, 0.16, 0.23), PAL.steel, 0, -0.08, 0);

  // 붉은 망토 (몸통 뒤 -z)
  add(j.torso, box(0.5, 0.55, 0.05), PAL.red, 0, D.chest * 0.45, -0.24, 0.18, 0, 0);

  // 검 (오른손): 검자 y=-0.06, 검신 길이 0.5 앞으로 기울임, 금색 횡수, 그룹 rotation.x=1.2
  const sword = new THREE.Group();
  add(sword, cylinder(0.03, 0.03, 0.16, 6), PAL.leather, 0, -0.06, 0);
  add(sword, box(0.2, 0.05, 0.06), PAL.gold, 0, 0.03, 0);
  add(sword, box(0.05, 0.5, 0.025), PAL.steel, 0, 0.28, 0.02, 0.15, 0, 0);
  sword.rotation.x = 1.2;
  j.wrR.add(sword);

  // 방패 (왼손): 바깥으로 향한 둥근 방패 + 금색 방패대
  const shield = new THREE.Group();
  add(shield, cone(0.23, 0.08, 6), C.body, 0, 0, 0);
  add(shield, sphere(0.05), PAL.gold, 0, 0, 0.06);
  shield.rotation.y = Math.PI / 2;
  j.wrL.add(shield);
}

export const PARTY_LOOKS = {
  warrior: {
    idle: 'idleSword',
    attack: 'slash',
    chibi: true,
    colours: { body: 0x2c5aa8, legs: PAL.iron },
    gear: warriorGear,
  },
};
