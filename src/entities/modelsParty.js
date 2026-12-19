// 6인 파티 영웅 로우폴리 모델 (부위별 색: 피부/눈/머리/옷/금속/가죽/나무)
import { add, cone, cylinder, box, sphere, torus, shade, PAL } from './unitParts.js';

// 다리 + 몸통 + 허리띠
function body(g, cloth, pants = PAL.leather) {
  add(g, box(0.12, 0.2, 0.14), pants, -0.1, 0.1, 0);
  add(g, box(0.12, 0.2, 0.14), pants, 0.1, 0.1, 0);
  add(g, cylinder(0.2, 0.27, 0.46, 6), cloth, 0, 0.41, 0);
  add(g, cylinder(0.245, 0.25, 0.08, 6), PAL.leather, 0, 0.32, 0);
  add(g, box(0.08, 0.08, 0.04), PAL.gold, 0, 0.32, 0.23);
}

// 얼굴(눈 포함) + 뒷머리
function head(g, skin, hair, y = 0.79) {
  add(g, sphere(0.18, 1), skin, 0, y, 0);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, -0.065, y + 0.01, 0.17);
  add(g, box(0.04, 0.045, 0.03), PAL.eye, 0.065, y + 0.01, 0.17);
  add(g, sphere(0.165, 0), hair, 0, y + 0.05, -0.07);
}

function hands(g, skin, x = 0.29, y = 0.46) {
  add(g, sphere(0.065, 0), skin, -x, y, 0.08);
  add(g, sphere(0.065, 0), skin, x, y, 0.08);
}

export const PARTY_BUILDS = {
  // 전사: 강철 투구와 붉은 깃, 푸른 방패, 검, 붉은 망토
  warrior(g, c) {
    body(g, c, PAL.iron);
    head(g, PAL.skin, PAL.hairBrown);
    hands(g, PAL.skin);
    add(g, cone(0.21, 0.17, 6), PAL.steel, 0, 0.99, -0.01);
    add(g, cone(0.04, 0.32, 4), PAL.red, 0, 1.13, -0.07, -0.5, 0, 0);
    add(g, box(0.46, 0.6, 0.04), PAL.red, 0, 0.44, -0.25, 0.22, 0, 0);
    add(g, box(0.34, 0.48, 0.07), 0x2c5aa8, -0.36, 0.45, 0.14);
    add(g, torus(0.1, 0.028, 6, 12), PAL.gold, -0.36, 0.45, 0.19);
    add(g, box(0.08, 0.62, 0.03), PAL.steel, 0.34, 0.86, 0.1, 0, 0, -0.12);
    add(g, box(0.22, 0.05, 0.07), PAL.gold, 0.31, 0.55, 0.1, 0, 0, -0.12);
  },
  // 드워프: 넓은 몸통, 뿔 투구, 붉은 수염, 큰 망치
  dwarf(g, c) {
    add(g, box(0.18, 0.16, 0.2), PAL.leather, -0.15, 0.08, 0);
    add(g, box(0.18, 0.16, 0.2), PAL.leather, 0.15, 0.08, 0);
    add(g, cylinder(0.32, 0.38, 0.5, 6), c, 0, 0.4, 0);
    add(g, cylinder(0.37, 0.38, 0.1, 6), PAL.hairBlack, 0, 0.28, 0);
    head(g, PAL.skinTan, PAL.hairRed, 0.82);
    hands(g, PAL.skinTan, 0.4, 0.45);
    add(g, cone(0.14, 0.36, 6), PAL.hairRed, 0, 0.6, 0.22, Math.PI - 0.35, 0, 0);
    add(g, box(0.18, 0.05, 0.05), PAL.hairRed, 0, 0.75, 0.19);
    add(g, cone(0.21, 0.16, 6), PAL.iron, 0, 1.02, -0.01);
    add(g, cone(0.05, 0.28, 4), PAL.bone, 0.21, 1.08, 0, 0, 0, -0.8);
    add(g, cone(0.05, 0.28, 4), PAL.bone, -0.21, 1.08, 0, 0, 0, 0.8);
    add(g, cylinder(0.04, 0.04, 0.95, 5), PAL.wood, 0.43, 0.56, 0.08);
    add(g, box(0.22, 0.22, 0.34), PAL.steel, 0.43, 1.06, 0.08);
    add(g, box(0.24, 0.06, 0.36), PAL.gold, 0.43, 1.06, 0.08);
  },
  // 궁수: 녹색 후드, 금발, 큰 활, 화살통
  archer(g, c) {
    body(g, c);
    head(g, PAL.skin, PAL.hairBlond);
    hands(g, PAL.skin);
    add(g, cone(0.24, 0.3, 6), shade(c, 0.65), 0, 1.04, -0.04, -0.25, 0, 0);
    add(g, torus(0.4, 0.03, 6, 16, Math.PI), PAL.wood, 0.3, 0.56, 0.1, 0, 0, -Math.PI / 2);
    add(g, box(0.012, 0.8, 0.012), PAL.white, 0.3, 0.56, 0.1);
    add(g, cylinder(0.08, 0.07, 0.48, 6), PAL.leather, -0.14, 0.62, -0.26, 0, 0, 0.45);
    add(g, cone(0.04, 0.14, 4), PAL.red, -0.27, 0.9, -0.26, 0, 0, 0.45);
    add(g, cone(0.04, 0.14, 4), PAL.white, -0.21, 0.93, -0.26, 0, 0, 0.45);
  },
  // 마법사: 긴 로브, 챙 넓은 뾰족 모자, 흰 수염, 보석 지팡이
  mage(g, c) {
    add(g, cylinder(0.18, 0.32, 0.62, 8), c, 0, 0.31, 0);
    add(g, box(0.07, 0.52, 0.04), PAL.gold, 0, 0.34, 0.27, -0.2, 0, 0);
    head(g, PAL.skin, PAL.hairWhite);
    hands(g, PAL.skin);
    add(g, cone(0.09, 0.22, 5), PAL.hairWhite, 0, 0.65, 0.16, Math.PI - 0.3, 0, 0);
    add(g, cylinder(0.32, 0.32, 0.04, 8), shade(c, 0.6), 0, 0.93, -0.02);
    add(g, cone(0.19, 0.46, 6), shade(c, 0.6), 0, 1.17, -0.05, -0.18, 0, 0);
    add(g, cylinder(0.15, 0.175, 0.07, 6), PAL.gold, 0, 0.98, -0.02);
    add(g, cylinder(0.03, 0.03, 1.15, 5), PAL.wood, 0.33, 0.6, 0.08);
    add(g, sphere(0.11, 0), PAL.gem, 0.33, 1.24, 0.08);
  },
  // 성직자: 흰 로브, 푸른 띠, 금빛 후광, 철퇴와 성서
  cleric(g, c) {
    add(g, cylinder(0.19, 0.31, 0.62, 8), c, 0, 0.31, 0);
    add(g, box(0.1, 0.56, 0.04), 0x3a68b8, 0, 0.34, 0.27, -0.19, 0, 0);
    add(g, box(0.04, 0.16, 0.03), PAL.gold, 0, 0.45, 0.28, -0.19, 0, 0);
    add(g, box(0.11, 0.04, 0.03), PAL.gold, 0, 0.48, 0.285, -0.19, 0, 0);
    head(g, PAL.skin, PAL.hairBlond);
    hands(g, PAL.skin);
    add(g, torus(0.17, 0.028, 6, 16), PAL.gold, 0, 1.1, -0.02, -Math.PI / 2);
    add(g, cylinder(0.03, 0.03, 0.66, 5), PAL.wood, 0.33, 0.6, 0.08);
    add(g, sphere(0.11, 0), PAL.gold, 0.33, 0.96, 0.08);
    add(g, box(0.2, 0.26, 0.09), 0x8a2a30, -0.32, 0.48, 0.16, 0, 0.3, 0);
  },
  // 도적: 검은 두건, 붉은 복면, 쌍단검
  rogue(g, c) {
    body(g, c, PAL.hairBlack);
    head(g, PAL.skinTan, PAL.hairBlack);
    hands(g, PAL.skinTan);
    add(g, cone(0.23, 0.22, 6), shade(c, 0.7), 0, 1.01, -0.04, -0.2, 0, 0);
    add(g, box(0.24, 0.1, 0.08), PAL.red, 0, 0.72, 0.15);
    add(g, box(0.09, 0.05, 0.4), PAL.red, 0.08, 0.64, -0.28, -0.5, 0.3, 0);
    add(g, box(0.05, 0.34, 0.025), PAL.steel, 0.31, 0.66, 0.12, 0, 0, -0.35);
    add(g, box(0.05, 0.34, 0.025), PAL.steel, -0.31, 0.66, 0.12, 0, 0, 0.35);
    add(g, box(0.11, 0.035, 0.05), PAL.gold, 0.26, 0.51, 0.12, 0, 0, -0.35);
    add(g, box(0.11, 0.035, 0.05), PAL.gold, -0.26, 0.51, 0.12, 0, 0, 0.35);
  },
};
