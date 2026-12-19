// 3종 보스 로우폴리 모델 (일반 유닛보다 훨씬 크고 장엄, 과대 무기/관)
import { add, cone, cylinder, box, sphere, torus, shade, PAL } from './unitParts.js';

// 두 눈 (+Z) + 뒷머리
function eyes(g, y, z = 0.15, hair) {
  add(g, box(0.04, 0.045, 0.03), PAL.eye, -0.06, y, z);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, 0.06, y, z);
  if (hair) add(g, sphere(0.165, 0), hair, 0, y + 0.04, -0.06);
}

export const BOSS_BUILDS = {
  // 오거: 거대한 배, 작은 머리, 커다란 가시 도끼, 사슬
  ogre(g, c) {
    add(g, box(0.16, 0.24, 0.18), PAL.leather, -0.14, 0.12, 0);
    add(g, box(0.16, 0.24, 0.18), PAL.leather, 0.14, 0.12, 0);
    add(g, cylinder(0.34, 0.3, 0.6, 6), c, 0, 0.52, 0);
    add(g, sphere(0.36, 1), shade(c, 1.08), 0, 0.44, 0.06); // 튀어나온 배
    add(g, cylinder(0.36, 0.36, 0.1, 6), PAL.leather, 0, 0.3, 0);
    add(g, box(0.1, 0.1, 0.05), PAL.gold, 0, 0.3, 0.32);
    add(g, sphere(0.14, 1), PAL.skinTan, 0, 0.94, 0.02); // 작은 머리
    eyes(g, 0.95, 0.14);
    add(g, cone(0.03, 0.16, 4), PAL.bone, -0.05, 0.84, 0.13, 0, 0, 0.4);
    add(g, cone(0.03, 0.16, 4), PAL.bone, 0.05, 0.84, 0.13, 0, 0, -0.4);
    add(g, cone(0.1, 0.18, 5), PAL.iron, 0.34, 0.7, 0); // 어깨 가시
    add(g, cone(0.1, 0.18, 5), PAL.iron, -0.34, 0.7, 0);
    add(g, torus(0.06, 0.02, 4, 8), PAL.iron, 0.34, 0.6, 0.1, 0.5, 0, 0); // 사슬
    add(g, torus(0.06, 0.02, 4, 8), PAL.iron, -0.34, 0.6, 0.1, 0.5, 0, 0);
    add(g, cylinder(0.05, 0.06, 1.15, 5), PAL.wood, 0.42, 0.55, 0.12, 0, 0, 0.18); // 도끼 자루
    add(g, sphere(0.22, 0), PAL.iron, 0.44, 1.2, 0.12); // 도끼 머리
    add(g, cone(0.05, 0.18, 4), PAL.iron, 0.44, 1.46, 0.12);
    add(g, cone(0.05, 0.18, 4), PAL.iron, 0.22, 1.2, 0.12);
    add(g, cone(0.05, 0.18, 4), PAL.iron, 0.66, 1.2, 0.12);
    add(g, cone(0.05, 0.18, 4), PAL.iron, 0.44, 1.2, 0.34);
    add(g, cone(0.05, 0.18, 4), PAL.iron, 0.44, 1.2, -0.1);
  },

  // 잿빛 기사: 검은 판금, 붉은 눈사이트 장갑, 거대한 양손검, 찢어진 망토
  ash_knight(g, c) {
    add(g, box(0.15, 0.42, 0.16), PAL.iron, -0.13, 0.21, 0);
    add(g, box(0.15, 0.42, 0.16), PAL.iron, 0.13, 0.21, 0);
    add(g, box(0.42, 0.5, 0.32), c, 0, 0.62, 0); // 판금 몸통
    add(g, box(0.46, 0.16, 0.36), PAL.iron, 0, 0.44, 0); // 허리갑옷
    add(g, box(0.1, 0.1, 0.05), PAL.gold, 0, 0.44, 0.33);
    add(g, sphere(0.17, 0), PAL.iron, 0.28, 0.8, 0); // 견갑
    add(g, sphere(0.17, 0), PAL.iron, -0.28, 0.8, 0);
    add(g, box(0.28, 0.32, 0.3), PAL.iron, 0, 1.0, 0); // 장갑
    add(g, box(0.3, 0.07, 0.32), c, 0, 1.16, 0); // 투구 날개
    add(g, box(0.09, 0.05, 0.03), PAL.red, -0.06, 1.0, 0.155); // 붉은 눈사이트
    add(g, box(0.09, 0.05, 0.03), PAL.red, 0.06, 1.0, 0.155);
    add(g, box(0.42, 0.72, 0.05), PAL.red, 0, 0.56, -0.2, 0.16, 0, 0); // 망토
    add(g, box(0.42, 0.22, 0.05), shade(PAL.red, 0.6), 0, 0.18, -0.24, 0.16, 0, 0); // 찢어진 밑단
    add(g, box(0.05, 0.72, 0.04), PAL.steel, 0.36, 0.72, 0.1); // 양손검 칼날
    add(g, cone(0.05, 0.22, 4), PAL.steel, 0.36, 1.22, 0.1);
    add(g, box(0.24, 0.05, 0.06), PAL.gold, 0.36, 0.44, 0.1); // 칼가드
    add(g, box(0.05, 0.16, 0.06), PAL.wood, 0.36, 0.33, 0.1); // 손잡이
    add(g, sphere(0.06, 0), PAL.gold, 0.36, 0.24, 0.1);
  },

  // 잿빛 군주: 로브 입은 왕, 찢어진 왕관, 어깨 가시, 떠 있는 불꽃, 긴 지팡이
  ash_lord(g, c) {
    add(g, cylinder(0.22, 0.42, 0.72, 8), c, 0, 0.36, 0); // 긴 로브
    add(g, cone(0.42, 0.2, 8), shade(c, 0.85), 0, 0.04, 0); // 옷자락
    add(g, cylinder(0.25, 0.25, 0.1, 8), PAL.gold, 0, 0.3, 0); // 금 띠
    add(g, box(0.08, 0.5, 0.04), PAL.gold, 0, 0.34, 0.26, -0.18, 0, 0); // 금 수대
    add(g, sphere(0.17, 1), PAL.skin, 0, 0.86, 0);
    eyes(g, 0.87, 0.15);
    add(g, cone(0.1, 0.32, 5), PAL.hairWhite, 0, 0.68, 0.14, Math.PI - 0.3, 0, 0); // 흰 수염
    add(g, cylinder(0.19, 0.19, 0.08, 6), PAL.gold, 0, 1.04, 0); // 왕관
    add(g, cone(0.04, 0.18, 4), PAL.gold, -0.13, 1.15, 0); // 찢어진 왕관
    add(g, cone(0.05, 0.24, 4), PAL.gold, 0, 1.17, 0);
    add(g, cone(0.04, 0.18, 4), PAL.gold, 0.13, 1.15, 0);
    add(g, sphere(0.035, 0), PAL.red, 0, 1.28, 0); // 왕관 보석
    add(g, cone(0.09, 0.3, 4), PAL.iron, 0.28, 0.8, 0); // 어깨 가시
    add(g, cone(0.09, 0.3, 4), PAL.iron, -0.28, 0.8, 0);
    add(g, sphere(0.05, 0), PAL.gem, 0.42, 0.5, 0.22); // 떠 있는 불꽃
    add(g, sphere(0.04, 0), PAL.gem, -0.4, 0.82, 0.12);
    add(g, sphere(0.05, 0), PAL.red, 0.12, 1.24, 0.32);
    add(g, sphere(0.04, 0), PAL.red, -0.22, 0.32, 0.26);
    add(g, cylinder(0.03, 0.035, 1.35, 5), PAL.wood, 0.34, 0.66, 0.1); // 지팡이
    add(g, sphere(0.13, 0), PAL.gem, 0.34, 1.36, 0.1); // 보석 지팡이 끝
  },
};
