// 전직 영웅 로우폴리 모델 (기본 파티 빌드 + 전직 전용 부가 파트)
import { add, cone, cylinder, box, sphere, torus, shade, PAL } from './unitParts.js';
import { PARTY_BUILDS } from './modelsParty.js';

export const PROMOTED_BUILDS = {
  // 기사(전사→방어): 금제 투구 문양, 가슴 플레이트, 방패 보강
  knight(g, c) {
    PARTY_BUILDS.warrior(g, c);
    add(g, cone(0.06, 0.2, 6), PAL.gold, 0, 1.16, 0.02);
    add(g, box(0.14, 0.16, 0.05), PAL.gold, 0, 0.6, 0.26);
    add(g, box(0.36, 0.5, 0.09), PAL.gold, -0.36, 0.45, 0.16);
  },
  // 광전사(전사→공격): 쌍날 도끼, 붉은 깃 강조
  berserker(g, c) {
    PARTY_BUILDS.warrior(g, c);
    add(g, cylinder(0.045, 0.045, 1.0, 5), PAL.wood, 0.36, 0.7, 0.1, 0, 0, 0.12);
    add(g, cone(0.13, 0.28, 4), PAL.steel, 0.42, 1.2, 0.1, 0, 0, -Math.PI / 2);
    add(g, cone(0.13, 0.28, 4), PAL.steel, 0.42, 0.3, 0.1, 0, 0, -Math.PI / 2);
    add(g, cone(0.05, 0.42, 4), PAL.red, 0, 1.2, -0.06, -0.4, 0, 0);
  },
  // 아이언월(드워프→방어): 대형 타워 실드
  ironwall(g, c) {
    PARTY_BUILDS.dwarf(g, c);
    add(g, box(0.5, 0.76, 0.08), shade(c, 0.85), -0.46, 0.46, 0.18);
    add(g, box(0.5, 0.07, 0.09), PAL.gold, -0.46, 0.8, 0.18);
    add(g, box(0.07, 0.76, 0.09), PAL.gold, -0.46, 0.46, 0.18);
    add(g, box(0.1, 0.1, 0.05), PAL.gold, -0.46, 0.46, 0.21);
  },
  // 룬스미스(드워프→마법): 발광 룬 지팡이
  runesmith(g, c) {
    PARTY_BUILDS.dwarf(g, c);
    add(g, cylinder(0.045, 0.045, 0.98, 5), PAL.wood, -0.46, 0.56, 0.12, 0, 0, 0.12);
    add(g, cone(0.13, 0.24, 6), PAL.gem, -0.46, 1.12, 0.12);
    add(g, sphere(0.07, 0), PAL.gem, -0.46, 1.12, 0.12);
    add(g, torus(0.09, 0.02, 6, 12), PAL.gold, -0.46, 1.12, 0.12, -Math.PI / 2);
  },
  // 레인저(궁수→원거리): 녹색 망토, 강조 화살
  ranger(g, c) {
    PARTY_BUILDS.archer(g, c);
    add(g, box(0.46, 0.64, 0.05), shade(c, 0.7), 0, 0.44, -0.28, 0.18, 0, 0);
    add(g, cone(0.035, 0.3, 4), PAL.white, -0.1, 0.96, -0.27, 0, 0, 0.5);
    add(g, cone(0.035, 0.3, 4), PAL.white, -0.17, 0.99, -0.27, 0, 0, 0.55);
  },
  // 스나이퍼(궁수→공격): 긴 산통 + 정조준 장치
  sniper(g, c) {
    PARTY_BUILDS.archer(g, c);
    add(g, cylinder(0.05, 0.05, 1.1, 6), shade(c, 0.7), 0.34, 0.6, 0.12, 0, 0, Math.PI / 2);
    add(g, cylinder(0.03, 0.03, 0.22, 6), PAL.iron, 0.5, 0.68, 0.12, 0, 0, Math.PI / 2);
    add(g, torus(0.05, 0.018, 6, 10), PAL.iron, 0.58, 0.68, 0.12, 0, Math.PI / 2);
  },
};

export default PROMOTED_BUILDS;
