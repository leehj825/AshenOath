// 섬 지형 (pure, no THREE). 좌표는 1200px 평면도 기준, 높이는 월드 단위.
// 잿들판(사막)은 desert.js가 따로 짓고, 여기서는 높이만 알려 준다.
import { MODEL_SCALE } from '../worldModelLayout.js';

export const PX = (1.04 * MODEL_SCALE) / 1200; // 평면도 1px의 월드 길이
export const WATER_Y = 0.35; // 섬 안쪽 물(협곡, 수몰지) 수면
export const DESERT_Y = 0.9;

export const DESERT_COAST = [[28, 600], [62, 562], [165, 548], [250, 568], [330, 590], [385, 600], [430, 660], [500, 668], [552, 668],
  [548, 760], [556, 800], [552, 860], [520, 878], [512, 922], [478, 918], [470, 885], [425, 876], [392, 888], [372, 925],
  [404, 930], [400, 944], [374, 946], [388, 990], [340, 1016], [262, 990], [205, 992], [188, 962], [162, 956], [168, 905],
  [188, 885], [150, 858], [140, 832], [100, 826], [45, 800], [42, 765], [68, 745], [60, 690], [55, 668], [22, 640]];

const REGIONS = {
  fort: [[570, 765], [730, 755], [730, 715], [900, 700], [900, 870], [866, 880], [866, 1000], [825, 1005], [822, 1118], [760, 1132],
    [655, 1118], [650, 1062], [600, 1070], [545, 1030], [520, 940], [530, 905], [552, 858], [570, 830]],
  throne: [[900, 700], [1040, 695], [1048, 790], [1030, 805], [1046, 832], [1062, 985], [975, 1002], [866, 1000], [866, 878],
    [905, 860], [900, 800], [955, 790], [950, 722], [900, 722]],
  crypt: [[556, 372], [700, 345], [832, 372], [832, 705], [730, 715], [730, 755], [552, 762], [552, 560], [575, 500]],
  forest: [[175, 322], [232, 310], [295, 300], [320, 240], [315, 190], [360, 160], [352, 100], [372, 65], [430, 46], [482, 60],
    [556, 70], [562, 110], [600, 135], [606, 170], [545, 185], [556, 240], [545, 270], [572, 296], [600, 300], [590, 372],
    [582, 420], [580, 500], [556, 560], [553, 668], [500, 668], [430, 660], [385, 600], [330, 590], [250, 568], [165, 548],
    [150, 500], [186, 440], [180, 380]],
  north: [[590, 300], [650, 265], [700, 286], [755, 286], [768, 240], [815, 225], [900, 255], [922, 300], [902, 330], [980, 405],
    [1000, 445], [1088, 465], [1092, 520], [1030, 532], [975, 580], [925, 652], [900, 697], [832, 697], [832, 372], [700, 345], [590, 372]],
};

// [x, y, 반지름, 높이, 종류] 계단식 바위산. 땅 밖이면 섬(암초)이 된다.
export const PEAKS = [
  [512, 105, 38, 2.4, 'gray'], [412, 190, 34, 2, 'gray'], [880, 300, 50, 2.8, 'gray'], [925, 455, 55, 3.2, 'gray'],
  [890, 560, 48, 2.6, 'gray'], [868, 660, 44, 2.4, 'brown'], [820, 265, 30, 1.4, 'gray'], [1145, 522, 32, 2.4, 'gray'],
  [590, 790, 34, 1.8, 'basalt'], [642, 775, 28, 1.6, 'basalt'], [545, 905, 30, 1.6, 'basalt'], [560, 1000, 34, 1.8, 'basalt'],
  [848, 1128, 26, 1.8, 'basalt'], [792, 1138, 30, 1.2, 'basalt'],
  [935, 722, 44, 4.6, 'obsidian'], [1040, 738, 44, 5, 'obsidian'], [1082, 795, 36, 2.8, 'obsidian'], [1052, 868, 46, 4.2, 'obsidian'],
  [1105, 862, 50, 3.4, 'obsidian'], [1115, 915, 34, 2.4, 'obsidian'], [1022, 952, 44, 3.4, 'obsidian'], [880, 992, 32, 2.4, 'obsidian'],
  [1148, 995, 34, 2.4, 'obsidian'], [1000, 1028, 20, 1.6, 'obsidian'], [940, 985, 34, 2, 'obsidian'],
];

export const BASE = { forest: 1, north: 1, crypt: 0.9, fort: 1, throne: 1.1 };

const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const disc = (cx, cy, r, n = 9) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});

// 평평한 윗면을 가진 단 (낮은 것부터). straight는 다듬은 석축.
export const PLATFORMS = [
  { region: 'forest', h: 1.6, poly: [[180, 325], [300, 300], [360, 345], [330, 450], [250, 500], [185, 440]] },
  { region: 'forest', h: 1.5, poly: [[415, 380], [530, 372], [532, 470], [500, 516], [420, 505]] },
  { region: 'crypt', h: 1.9, straight: true, poly: box(660, 466, 808, 590) },
  { region: 'crypt', h: 2.4, straight: true, poly: box(688, 462, 792, 504) },
  { region: 'fort', h: 1.9, straight: true, poly: box(745, 718, 888, 832) },
  { region: 'throne', h: 1.5, poly: box(915, 858, 975, 912) },
  { region: 'throne', h: 2, poly: box(945, 800, 1015, 858) },
  { region: 'throne', h: 2.6, poly: disc(995, 745, 66) },
  { region: 'throne', h: 3.4, poly: disc(995, 745, 42) },
];

// 계단: [x, 위쪽 y, 아래쪽 y, 위 높이, 아래 높이, 폭(월드)]
export const STAIRS = [
  [728, 588, 630, 1.9, 0.9, 1.3],
  [813, 830, 866, 1.9, 1, 1.3],
  [960, 854, 884, 2, 1.5, 0.9],
  [995, 786, 822, 2.6, 2, 1.2],
  [995, 762, 786, 3.4, 2.6, 1],
];

// 물웅덩이와 협곡
export const POOLS = [
  box(536, 420, 570, 700),
  [[556, 384], [700, 356], [832, 384], [832, 428], [556, 430]],
  box(806, 428, 832, 704),
  [[556, 662], [636, 668], [630, 730], [600, 756], [556, 756]],
];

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
  for (const [sx, y0, y1, top, bottom, w] of STAIRS) {
    if (Math.abs(x - sx) * PX <= w / 2 && y >= y0 && y <= y1) return [top + ((bottom - top) * (y - y0)) / (y1 - y0), region];
  }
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
  if (inside(DESERT_COAST, x, y)) return { h: DESERT_Y, mat: 'desert', region: 'desert' };
  const region = ORDER.find((r) => inside(REGIONS[r], x, y));
  let out = null;
  if (region) {
    const [h, mat, water] = floor(region, x, y);
    out = { h, mat, water: !!water, region };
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
