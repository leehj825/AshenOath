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

export const MONSTER_BUILDS = {
  ash_wolf: ashWolf,
  skeleton,
  shield_guard: shieldGuard,
};
