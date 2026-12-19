// 3종 몬스터 로우폴리 모델 (사족비인간·골격·중갑; PAL 팔레트 활용, 과대 무기/장식)
import { add, cone, cylinder, box, sphere, shade, PAL } from './unitParts.js';

const RUST = 0xa8402e; // 녹슨 붉은 강철

// 잿빛 이리: 사족, 긴 주둥이, 뾰족 귀, 꼬리, 빛나는 눈 (비인간)
function ashWolf(g, c) {
  const leg = shade(c, 0.65);
  for (const sx of [-1, 1]) for (const sz of [-0.25, 0.25]) add(g, box(0.1, 0.3, 0.1), leg, sx * 0.1, 0.15, sz);
  add(g, box(0.3, 0.3, 0.7), c, 0, 0.35, 0);
  add(g, cone(0.08, 0.35, 4), shade(c, 0.8), 0, 0.42, -0.45, -1.0, 0, 0);
  add(g, sphere(0.06, 0), PAL.red, 0, 0.6, -0.58);
  add(g, sphere(0.16, 1), shade(c, 1.15), 0, 0.42, 0.42);
  add(g, cone(0.08, 0.3, 4), shade(c, 1.15), 0, 0.4, 0.62, Math.PI / 2, 0, 0);
  add(g, cone(0.05, 0.16, 3), shade(c, 0.5), 0.08, 0.6, 0.4, 0, 0, 0.3);
  add(g, cone(0.05, 0.16, 3), shade(c, 0.5), -0.08, 0.6, 0.4, 0, 0, -0.3);
  add(g, box(0.04, 0.045, 0.03), PAL.gem, 0.06, 0.46, 0.55);
  add(g, box(0.04, 0.045, 0.03), PAL.gem, -0.06, 0.46, 0.55);
}

// 골격병: 가늘고 긴 뼈 다리/팔, 두개골 + 어두운 안구, 녹슨 검
function skeleton(g, c) {
  add(g, cylinder(0.06, 0.07, 0.4, 5), PAL.bone, 0.1, 0.2, 0);
  add(g, cylinder(0.06, 0.07, 0.4, 5), PAL.bone, -0.1, 0.2, 0);
  add(g, cylinder(0.16, 0.14, 0.4, 6), c, 0, 0.6, 0);
  add(g, box(0.2, 0.16, 0.12), PAL.leather, 0, 0.42, 0);
  add(g, cylinder(0.05, 0.06, 0.35, 5), PAL.bone, 0.22, 0.62, 0);
  add(g, cylinder(0.05, 0.06, 0.35, 5), PAL.bone, -0.22, 0.62, 0);
  add(g, sphere(0.14, 1), PAL.bone, 0, 0.9, 0);
  add(g, box(0.14, 0.06, 0.12), PAL.bone, 0, 0.84, 0.1);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, -0.05, 0.91, 0.13);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, 0.05, 0.91, 0.13);
  add(g, cylinder(0.03, 0.03, 0.3, 5), PAL.wood, 0.26, 0.62, 0.05);
  add(g, box(0.14, 0.03, 0.03), PAL.iron, 0.26, 0.78, 0.05);
  add(g, box(0.05, 0.4, 0.02), RUST, 0.26, 1.05, 0.05);
}

// 방패수: 중갑, 몸과 같은 높이의 타워 방패, 짧은 창
function shieldGuard(g, c) {
  add(g, box(0.12, 0.4, 0.14), PAL.iron, 0.12, 0.2, 0);
  add(g, box(0.12, 0.4, 0.14), PAL.iron, -0.12, 0.2, 0);
  add(g, box(0.3, 0.45, 0.2), c, 0, 0.62, 0);
  add(g, box(0.32, 0.08, 0.22), PAL.iron, 0, 0.48, 0);
  add(g, sphere(0.1, 0), PAL.iron, 0.2, 0.82, 0);
  add(g, sphere(0.1, 0), PAL.iron, -0.2, 0.82, 0);
  add(g, box(0.18, 0.16, 0.2), c, 0, 0.95, 0);
  add(g, box(0.04, 0.03, 0.02), PAL.red, -0.05, 0.96, 0.11);
  add(g, box(0.04, 0.03, 0.02), PAL.red, 0.05, 0.96, 0.11);
  add(g, box(0.35, 0.9, 0.08), PAL.leather, -0.28, 0.5, 0.15);
  add(g, cone(0.03, 0.3, 4), PAL.iron, -0.28, 1.0, 0.15);
  add(g, sphere(0.05, 0), PAL.gold, -0.28, 1.15, 0.15);
  add(g, cylinder(0.03, 0.03, 0.7, 5), PAL.wood, 0.3, 0.5, 0.05);
  add(g, cone(0.04, 0.2, 4), PAL.steel, 0.3, 0.95, 0.05);
}

// 네크로맨서: 높은 어두운 후드 로브, 창백한 얼굴, 두개골+초록 구슬 지팡이
function necromancer(g, c) {
  const hood = shade(c, 0.7);
  add(g, cylinder(0.2, 0.34, 0.66, 8), c, 0, 0.33, 0);
  add(g, box(0.08, 0.55, 0.04), PAL.bone, 0, 0.34, 0.27, -0.25, 0, 0);
  add(g, sphere(0.17, 1), PAL.bone, 0, 0.78, 0.02);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, -0.06, 0.79, 0.18);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, 0.06, 0.79, 0.18);
  add(g, cone(0.22, 0.42, 6), hood, 0, 1.0, -0.02, -0.12, 0, 0);
  add(g, sphere(0.07, 0), shade(c, 0.4), 0.16, 0.5, 0.1);
  add(g, sphere(0.07, 0), shade(c, 0.4), -0.16, 0.5, 0.1);
  add(g, cylinder(0.03, 0.03, 1.1, 5), PAL.wood, 0.3, 0.55, 0.08);
  add(g, sphere(0.09, 1), PAL.bone, 0.3, 1.16, 0.08);
  add(g, box(0.05, 0.045, 0.03), PAL.eye, 0.26, 1.15, 0.14);
  add(g, box(0.05, 0.045, 0.03), PAL.eye, 0.34, 1.15, 0.14);
  add(g, sphere(0.12, 1), 0x50ff70, 0.3, 1.34, 0.08);
}

// 애쉬 사제: 높은 미트레, 잿빛 하얀 로브+붉은 트림, 사슬에 매단 향로
function ash_priest(g, c) {
  add(g, cylinder(0.2, 0.33, 0.7, 8), PAL.white, 0, 0.35, 0);
  add(g, box(0.07, 0.6, 0.04), PAL.red, 0, 0.36, 0.28, -0.2, 0, 0);
  add(g, cylinder(0.21, 0.22, 0.06, 8), PAL.red, 0, 0.2, 0);
  add(g, sphere(0.17, 1), PAL.skin, 0, 0.8, 0.02);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, -0.06, 0.81, 0.18);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, 0.06, 0.81, 0.18);
  add(g, cone(0.16, 0.5, 4), c, 0, 1.22, -0.02, 0.1, 0, 0);
  add(g, cone(0.1, 0.18, 4), PAL.gold, 0, 1.32, -0.02, 0.1, 0, 0);
  add(g, sphere(0.07, 0), PAL.skin, 0.17, 0.52, 0.1);
  add(g, sphere(0.07, 0), PAL.skin, -0.17, 0.52, 0.1);
  add(g, cylinder(0.02, 0.02, 0.5, 4), PAL.gold, -0.24, 0.55, 0.12, 0, 0, 0.5);
  add(g, box(0.1, 0.12, 0.1), PAL.iron, -0.28, 0.28, 0.16);
  add(g, cone(0.06, 0.06, 6), PAL.iron, -0.28, 0.36, 0.16);
}

export const MONSTER_BUILDS = {
  ash_wolf: ashWolf,
  skeleton,
  shield_guard: shieldGuard,
  necromancer,
  ash_priest,
};
