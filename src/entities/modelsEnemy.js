// 4종 적 유닛 로우폴리 모델 (잿빛·붉은 팔레트, 과대 무기/머리장식)
import { add, cone, cylinder, box, sphere, torus, shade, PAL } from './unitParts.js';

const ASH = 0x6f6f78; // 적 주조 (잿빛)
const ASH_D = 0x484852;
const RUST = 0xa8402e; // 붉은 강조

// 굽은 몸통 + 짧은 다리 + 허리띠
function goblinBody(g, c) {
  add(g, box(0.1, 0.16, 0.12), ASH_D, -0.09, 0.08, 0);
  add(g, box(0.1, 0.16, 0.12), ASH_D, 0.09, 0.08, 0);
  add(g, cylinder(0.2, 0.26, 0.42, 6), c, 0.03, 0.36, 0, 0.28, 0, 0);
  add(g, cylinder(0.225, 0.225, 0.08, 6), PAL.leather, 0.03, 0.27, 0);
}

// 큰 뾰족 귀 + 두 눈
function goblinHead(g, skin, y = 0.66) {
  add(g, sphere(0.16, 1), skin, 0, y, 0);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, -0.055, y + 0.01, 0.15);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, 0.055, y + 0.01, 0.15);
  add(g, cone(0.06, 0.26, 3), skin, 0.16, y + 0.04, -0.02, 0, 0, -0.7);
  add(g, cone(0.06, 0.26, 3), skin, -0.16, y + 0.04, -0.02, 0, 0, 0.7);
}

export const ENEMY_BUILDS = {
  // 고블린: 굽은 몸, 큰 귀, 둔한 도끼, 붉은 띠
  goblin(g, c) {
    goblinBody(g, c);
    goblinHead(g, PAL.skinTan);
    add(g, box(0.28, 0.06, 0.05), RUST, 0.03, 0.3, 0.2);
    add(g, cylinder(0.03, 0.035, 0.5, 5), PAL.wood, 0.3, 0.42, 0.1, 0, 0, 0.25);
    add(g, box(0.16, 0.3, 0.03), PAL.iron, 0.34, 0.66, 0.1, 0, 0, 0.25);
    add(g, cone(0.16, 0.15, 3), PAL.iron, 0.34, 0.85, 0.1, 0, 0, 0.25);
  },
  // 고블린 궁수: 짧은 활 + 화살통
  goblin_archer(g, c) {
    goblinBody(g, c);
    goblinHead(g, PAL.skinTan);
    add(g, box(0.26, 0.06, 0.05), RUST, 0.03, 0.3, 0.2);
    add(g, torus(0.22, 0.025, 6, 14, Math.PI), PAL.wood, 0.3, 0.5, 0.1, 0, 0, -Math.PI / 2);
    add(g, box(0.01, 0.44, 0.01), PAL.white, 0.3, 0.5, 0.1);
    add(g, cylinder(0.07, 0.06, 0.4, 6), PAL.leather, -0.12, 0.58, -0.22, 0, 0, 0.4);
    add(g, cone(0.03, 0.14, 4), RUST, -0.25, 0.84, -0.22, 0, 0, 0.4);
    add(g, cone(0.03, 0.14, 4), PAL.white, -0.2, 0.87, -0.22, 0, 0, 0.4);
  },
  // 고블린 설테인: 두개골 가면, 깃털 관, 빛나는 지팡이
  goblin_shaman(g, c) {
    goblinBody(g, c);
    add(g, sphere(0.16, 1), PAL.skinTan, 0, 0.66, 0);
    add(g, cone(0.06, 0.24, 3), PAL.skinTan, 0.16, 0.7, -0.02, 0, 0, -0.7);
    add(g, cone(0.06, 0.24, 3), PAL.skinTan, -0.16, 0.7, -0.02, 0, 0, 0.7);
    add(g, box(0.24, 0.24, 0.05), PAL.bone, 0, 0.66, 0.13);
    add(g, box(0.045, 0.045, 0.02), PAL.eye, -0.06, 0.69, 0.165);
    add(g, box(0.045, 0.045, 0.02), PAL.eye, 0.06, 0.69, 0.165);
    add(g, cone(0.02, 0.05, 4), PAL.eye, 0, 0.6, 0.16);
    add(g, cone(0.2, 0.22, 6), ASH_D, 0, 0.84, -0.02);
    add(g, cone(0.04, 0.26, 4), c, 0.03, 1.02, 0.03, 0.35, 0, 0);
    add(g, cone(0.04, 0.26, 4), PAL.hairWhite, -0.03, 1.0, -0.01, -0.35, 0, 0);
    add(g, cylinder(0.03, 0.03, 0.95, 5), PAL.wood, 0.3, 0.5, 0.1);
    add(g, sphere(0.1, 0), c, 0.3, 1.0, 0.1);
  },
  // 오크: 큰 체구, 앞니 두 개, 가시 어깨, 큰 도끼
  orc(g, c) {
    add(g, box(0.14, 0.2, 0.16), ASH_D, -0.13, 0.1, 0);
    add(g, box(0.14, 0.2, 0.16), ASH_D, 0.13, 0.1, 0);
    add(g, cylinder(0.26, 0.32, 0.5, 6), c, 0, 0.42, 0);
    add(g, cylinder(0.3, 0.3, 0.08, 6), RUST, 0, 0.3, 0);
    add(g, box(0.11, 0.11, 0.05), PAL.gold, 0, 0.3, 0.27);
    add(g, sphere(0.2, 1), PAL.skinTan, 0, 0.82, 0);
    add(g, box(0.04, 0.045, 0.03), PAL.eye, -0.07, 0.83, 0.18);
    add(g, box(0.04, 0.045, 0.03), PAL.eye, 0.07, 0.83, 0.18);
    add(g, box(0.17, 0.1, 0.13), shade(PAL.skinTan, 0.88), 0, 0.72, 0.16);
    add(g, cone(0.03, 0.15, 4), PAL.bone, -0.05, 0.78, 0.21, 0, 0, 0.5);
    add(g, cone(0.03, 0.15, 4), PAL.bone, 0.05, 0.78, 0.21, 0, 0, -0.5);
    add(g, cone(0.13, 0.16, 5), PAL.iron, 0.33, 0.72, -0.02);
    add(g, cone(0.13, 0.16, 5), PAL.iron, -0.33, 0.72, -0.02);
    add(g, cylinder(0.04, 0.045, 1.05, 5), PAL.wood, 0.38, 0.55, 0.1, 0, 0, 0.2);
    add(g, box(0.18, 0.36, 0.05), PAL.iron, 0.42, 0.96, 0.1, 0, 0, 0.2);
    add(g, cone(0.18, 0.17, 4), PAL.iron, 0.42, 1.18, 0.1, 0, 0, 0.2);
  },
};
