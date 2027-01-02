// 섬 지형 (pure, no THREE). 좌표는 1200px 평면도 기준, 높이는 월드 단위.
// 잿들판(사막)은 desert.js가 따로 짓고, 여기서는 높이만 알려 준다.
import { MODEL_SCALE } from '../worldModelLayout.js';

export const PX = (1.04 * MODEL_SCALE) / 1200; // 평면도 1px의 월드 길이
export const WATER_Y = 0.35; // 섬 안쪽 물(협곡, 수몰지) 수면
export const DESERT_Y = 0.9;

export const DESERT_COAST = [[28, 600], [62, 562], [165, 548], [250, 568], [330, 590], [385, 600], [430, 660], [500, 668], [552, 668],
  [548, 760], [538, 800], [520, 836], [514, 878], [512, 922], [478, 918], [470, 885], [425, 876], [392, 888], [372, 925],
  [404, 930], [400, 944], [374, 946], [388, 990], [340, 1016], [262, 990], [205, 992], [188, 962], [162, 956], [168, 905],
  [188, 885], [150, 858], [140, 832], [100, 826], [45, 800], [42, 765], [68, 745], [60, 690], [55, 668], [22, 640]];

const REGIONS = {
  fort: [[570, 765], [730, 755], [730, 715], [900, 700], [900, 870], [866, 880], [866, 1000], [825, 1005], [822, 1118], [760, 1132],
    [655, 1118], [650, 1062], [600, 1070], [545, 1030], [530, 940], [548, 905], [564, 878], [570, 830]],
  throne: [[900, 700], [1040, 695], [1048, 790], [1030, 805], [1046, 832], [1062, 985], [975, 1002], [866, 1000], [866, 878],
    [905, 860], [900, 800], [955, 790], [950, 722], [900, 722]],
  crypt: [[556, 372], [700, 345], [832, 372], [832, 705], [730, 715], [730, 755], [552, 762], [552, 700], [574, 668], [574, 430], [558, 404]],
  forest: [[175, 322], [232, 310], [295, 300], [320, 240], [315, 190], [360, 160], [352, 100], [372, 65], [430, 46], [482, 60],
    [556, 70], [562, 110], [600, 135], [606, 170], [545, 185], [556, 240], [545, 270], [572, 296], [600, 300], [590, 372],
    [570, 414], [540, 432], [540, 668], [500, 668], [430, 660], [385, 600], [330, 590], [250, 568], [165, 548],
    [150, 500], [186, 440], [180, 380]],
  north: [[590, 300], [650, 265], [700, 286], [755, 286], [768, 240], [815, 225], [900, 255], [922, 300], [902, 330], [980, 405],
    [1000, 445], [1088, 465], [1092, 520], [1030, 532], [975, 580], [925, 652], [900, 697], [832, 697], [832, 372], [700, 345], [590, 372]],
};

// [x, y, 반지름, 높이, 종류] 계단식 바위산. 땅 밖이면 섬(암초)이 된다.
export const PEAKS = [
  [512, 105, 38, 3.48, 'gray'], [412, 190, 34, 2.9, 'gray'], [880, 300, 50, 4.06, 'gray'], [925, 455, 55, 4.64, 'gray'],
  [890, 560, 48, 3.77, 'gray'], [868, 660, 44, 3.48, 'brown'], [820, 265, 30, 2.03, 'gray'], [1145, 522, 32, 3.48, 'gray'],
  [590, 790, 34, 2.61, 'basalt'], [642, 775, 28, 2.32, 'basalt'], [556, 958, 28, 2.32, 'basalt'], [560, 1000, 34, 2.61, 'basalt'],
  [848, 1128, 26, 2.61, 'basalt'], [792, 1138, 30, 1.74, 'basalt'],
  [935, 722, 44, 6.67, 'obsidian'], [1040, 738, 44, 7.25, 'obsidian'], [1082, 795, 36, 4.06, 'obsidian'], [1052, 868, 46, 6.09, 'obsidian'],
  [1105, 862, 50, 4.93, 'obsidian'], [1115, 915, 34, 3.48, 'obsidian'], [1022, 952, 44, 4.93, 'obsidian'], [880, 992, 32, 3.48, 'obsidian'],
  [1148, 995, 34, 3.48, 'obsidian'], [1000, 1028, 20, 2.32, 'obsidian'], [940, 985, 34, 2.9, 'obsidian'],
];

// 높이는 원래 섬 모델에서 잰 값에 맞춘다
export const BASE = { forest: 2.3, north: 1.4, crypt: 1.7, fort: 2.4, throne: 2.6 };
export const CAMP_Y = 1.9; // 사막 야영지 대지

const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const disc = (cx, cy, r, n = 9) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});

// 평평한 윗면을 가진 단 (낮은 것부터). straight는 다듬은 석축.
export const PLATFORMS = [
  { region: 'forest', h: 3.1, poly: [[180, 325], [300, 300], [360, 345], [330, 450], [250, 500], [185, 440]] },
  { region: 'forest', h: 3, poly: [[415, 380], [530, 372], [532, 470], [500, 516], [420, 505]] },
  { region: 'forest', h: 3.8, poly: [[192, 330], [262, 312], [282, 352], [240, 382], [190, 372]] },
  { region: 'forest', h: 3.6, poly: [[204, 446], [262, 434], [286, 478], [254, 512], [206, 500]] },
  { region: 'forest', h: 3.1, poly: [[356, 188], [428, 178], [440, 236], [380, 254], [350, 232]] },
  { region: 'forest', h: 2.8, poly: [[466, 118], [540, 112], [548, 196], [498, 210], [462, 172]] },
  { region: 'crypt', h: 2.8, straight: true, poly: box(660, 466, 808, 590) },
  { region: 'crypt', h: 3.4, straight: true, poly: box(688, 462, 792, 504) },
  { region: 'fort', h: 3.8, straight: true, poly: box(745, 718, 888, 832) },
  { region: 'throne', h: 3.1, poly: box(915, 858, 975, 912) },
  { region: 'throne', h: 3.8, poly: box(930, 800, 1015, 858) },
  { region: 'throne', h: 4.6, poly: disc(995, 745, 66) },
  { region: 'throne', h: 5.6, poly: disc(995, 745, 42) },
];

// 오르막(숲·사막은 흙 비탈, 나머지는 돌계단): 낮은 끝 a에서 높은 끝 b까지, 폭 w(평면도 px). 높은 땅덩어리 바깥에 놓아야 보인다.
export const STAIRS = [
  { a: [227, 758], b: [227, 720], w: 32, from: 0.9, to: 1.9 }, // 야영지 언덕
  { a: [468, 716], b: [468, 664], w: 36, from: 0.9, to: 2.3 }, // 사막 → 숲
  { a: [473, 535], b: [493, 511], w: 34, from: 2.3, to: 3 }, // 숲 보스 대지
  { a: [308, 508], b: [291, 481], w: 30, from: 2.3, to: 3.1 }, // 서쪽 사당 언덕
  { a: [582, 622], b: [532, 622], w: 30, from: 1.7, to: 2.3, bridge: true }, // 협곡 다리
  { a: [727, 617], b: [727, 587], w: 32, from: 1.7, to: 2.8 }, // 지하묘지 단
  { a: [766, 532], b: [766, 501], w: 28, from: 2.8, to: 3.4 }, // 지하묘지 윗단
  { a: [510, 864], b: [574, 864], w: 30, from: 0.9, to: 2.4, bridge: true }, // 해협 다리 → 요새
  { a: [850, 946], b: [870, 946], w: 30, from: 2.4, to: 2.6 }, // 요새 → 왕좌
  { a: [813, 870], b: [813, 829], w: 32, from: 2.4, to: 3.8 }, // 요새 윗성
  { a: [942, 936], b: [942, 909], w: 34, from: 2.6, to: 3.1 }, // 왕좌로 오르는 계단들
  { a: [947, 886], b: [947, 855], w: 30, from: 3.1, to: 3.8 },
  { a: [995, 840], b: [995, 806], w: 30, from: 3.8, to: 4.6 },
  { a: [995, 810], b: [995, 782], w: 24, from: 4.6, to: 5.6 },
];

// 계단 위의 점이면 높이, 아니면 null
export function stairAt(st, x, y) {
  const dx = st.b[0] - st.a[0], dy = st.b[1] - st.a[1], len = Math.hypot(dx, dy);
  const t = ((x - st.a[0]) * dx + (y - st.a[1]) * dy) / (len * len);
  const side = Math.abs((x - st.a[0]) * dy - (y - st.a[1]) * dx) / len;
  if (t < 0 || t > 1 || side > st.w / 2) return null;
  return st.from + (st.to - st.from) * t;
}

// 물웅덩이와 협곡
export const POOLS = [
  [[348, 268], [372, 262], [392, 320], [418, 396], [416, 458], [398, 502], [374, 524], [346, 516], [350, 494], [376, 488], [392, 450], [394, 398], [372, 330]],
  [[576, 380], [700, 356], [832, 384], [832, 428], [576, 430]],
  box(806, 428, 832, 704),
  [[576, 662], [636, 668], [630, 730], [600, 756], [576, 756]],
];

// 숲과 지하묘지를 가르는 협곡 물길
export const GORGE = box(532, 408, 580, 676);
export const GORGE_Y = 0.6;

export const LAVA = [
  [[722, 762], [742, 768], [730, 815], [700, 835], [668, 842], [672, 825], [710, 800]],
  [[722, 836], [752, 842], [784, 858], [780, 876], [742, 872], [726, 856]],
  [[838, 846], [898, 846], [900, 866], [838, 868]],
  [[752, 918], [772, 918], [764, 960], [780, 988], [772, 1002], [736, 1012], [750, 990], [738, 960]],
  [[712, 1040], [732, 1040], [730, 1085], [746, 1105], [742, 1132], [720, 1132], [708, 1090]],
];

export { REGIONS };

export function inside(poly, x, y) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) hit = !hit;
  }
  return hit;
}

export const hash = (a, b) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// 지역 안 한 점의 [높이, 재질, 물인가]
function floor(region, x, y) {
  let h = null;
  for (const p of PLATFORMS) if (p.region === region && inside(p.poly, x, y)) h = h === null ? p.h : Math.max(h, p.h);
  if (h !== null) return [h, region];
  if (POOLS.some((p) => inside(p, x, y))) return [BASE[region], 'water', true];
  if (region === 'fort' && LAVA.some((p) => inside(p, x, y))) return [BASE[region], 'lava'];
  return [BASE[region], region];
}

const ORDER = ['fort', 'throne', 'crypt', 'forest', 'north'];

// 평면도 한 점의 지형. 바다면 null.
export function sample(x, y) {
  if (inside(DESERT_COAST, x, y) && !ORDER.some((r) => inside(REGIONS[r], x, y))) {
    for (const st of STAIRS) {
      const h = stairAt(st, x, y);
      if (h !== null) return { h, mat: 'desert', region: 'desert' };
    }
    const camp = x >= 172 && x <= 286 && y >= 630 && y <= 718;
    const h = camp ? CAMP_Y : DESERT_Y;
    return { h, mat: 'desert', region: 'desert' };
  }
  const region = ORDER.find((r) => inside(REGIONS[r], x, y));
  let out = null;
  if (region) {
    const [h, mat, water] = floor(region, x, y);
    out = { h, mat, water: !!water, region };
  }
  for (const st of STAIRS) { // 계단은 지역·해안 경계를 넘어 걸칠 수 있다
    const h = stairAt(st, x, y);
    if (h !== null) return { h, mat: out?.mat ?? 'stairs', water: false, region: out?.region ?? region ?? 'fort' };
  }
  for (const [px, py, rad, top, kind] of PEAKS) {
    const d = Math.hypot(x - px, y - py) / rad;
    if (d >= 1) continue;
    const h = (out ? out.h : 0.4) + (1 - d) * top;
    if (!out || h > out.h) out = { h, mat: kind, region: region ?? kind, peak: true };
  }
  return out;
}

export const toPx = (x, z) => [x / PX + 600, z / PX + 600];

// 월드 좌표의 지면 높이. 바다면 null.
export function heightAt(x, z) {
  const c = sample(...toPx(x, z));
  return c ? c.h : null;
}
