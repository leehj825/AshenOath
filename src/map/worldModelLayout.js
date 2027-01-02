// 월드 섬 모델(world_island.glb) 위의 배치 좌표와 지면 높이 (pure, no THREE)
// 좌표는 모델을 위에서 본 1200px 그림의 픽셀 값으로 적는다.

export const MODEL_SCALE = 48; // 모델 가로 1 → 월드 48

export const at = ([px, py]) => [((px - 600) / 1200) * 1.04 * MODEL_SCALE, ((py - 600) / 1200) * 1.04 * MODEL_SCALE];

// [장][노드]: 잿들판(사막) → 가시숲 → 지하묘지(수몰 유적) → 불씨 요새(용암) → 잿빛 왕좌(수정 산)
export const MODEL_NODES = [
  [[330, 893], [223, 752], [385, 769]],
  [[433, 600], [307, 543], [492, 450]],
  [[590, 610], [690, 624], [730, 522]],
  [[690, 945], [740, 1024], [815, 778]],
  [[905, 945], [942, 878], [975, 833]],
].map((z) => z.map(at));

export const MODEL_LABELS = [[150, 690], [290, 340], [720, 400], [590, 1070], [1080, 890]].map(at);
export const MODEL_ENDLESS = at([1045, 492]);
export const MODEL_VILLAGE = at([250, 935]); // 외전 느티말 피난촌 표시

// 모델에 그려진 길. ROAD_VIAS[i]는 i번째 노드(장*3+노드)로 들어가는 길의 경유점.
const ROAD_VIAS = [
  [[333, 965], [333, 930]], // 남쪽 해변 상륙지
  [[320, 853], [318, 815], [280, 818], [230, 815], [222, 790]],
  [[222, 790], [230, 815], [280, 818], [320, 812], [348, 806], [353, 774]],
  // 잿들판 → 가시숲: 북쪽 길, 계단, 다리
  [[430, 766], [466, 766], [468, 727], [470, 677], [466, 645], [470, 620], [450, 617]],
  [[427, 573], [413, 558], [380, 563], [340, 557]],
  [[340, 557], [380, 563], [413, 558], [447, 547], [480, 527], [500, 503], [497, 480], [480, 462]],
  // 가시숲 → 지하묘지: 다리를 건너 동쪽
  [[497, 480], [500, 503], [480, 527], [447, 547], [427, 573], [434, 616], [472, 619], [533, 623], [560, 622]],
  [[640, 610]],
  [[715, 622], [727, 595], [727, 560]],
  // 지하묘지 → 불씨 요새: 숲 다리, 사막 길, 해협 다리를 돌아간다
  [[727, 560], [727, 595], [715, 622], [690, 624], [640, 610], [590, 610], [560, 622], [533, 623], [472, 619],
    [450, 617], [470, 620], [466, 645], [470, 677], [468, 727], [466, 766], [483, 793], [500, 843], [527, 866],
    [550, 865], [580, 852], [645, 848], [682, 865], [698, 902], [688, 918]],
  [[686, 962], [676, 1000], [674, 1023]],
  [[674, 1023], [676, 1000], [688, 918], [700, 903], [750, 899], [807, 897], [810, 838]],
  // 불씨 요새 → 잿빛 왕좌
  [[810, 838], [807, 897], [813, 950], [838, 955], [870, 945]],
  [[930, 945], [940, 920]],
  [[945, 850]],
];

// 전체 길을 하나의 꺾은선으로 잇고, 노드마다 길 위 거리를 기록한다
export const ROAD_POINTS = [];
export const NODE_DIST = [];
{
  let total = 0;
  const push = (p) => {
    const last = ROAD_POINTS[ROAD_POINTS.length - 1];
    if (last) total += Math.hypot(p[0] - last.x, p[1] - last.z);
    ROAD_POINTS.push({ x: p[0], z: p[1], d: total });
  };
  MODEL_NODES.flat().forEach((node, i) => {
    for (const via of ROAD_VIAS[i]) push(at(via));
    push(node);
    NODE_DIST.push(total);
  });
}

// 길 위 거리 d의 좌표와 진행 방향
export function pointOnRoad(d) {
  const pts = ROAD_POINTS;
  let i = 1;
  while (i < pts.length - 1 && pts[i].d < d) i += 1;
  const a = pts[i - 1], b = pts[i];
  const t = b.d > a.d ? Math.max(0, Math.min(1, (d - a.d) / (b.d - a.d))) : 0;
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, dx: b.x - a.x, dz: b.z - a.z };
}

// 삼각형 목록에서 격자 높이표를 만든다(칸마다 가장 높은 면). 지면이 없으면 null.
export function buildHeightField(positions, indices, size = 240) {
  const grid = new Float32Array(size * size).fill(-Infinity);
  const cell = (v) => (v + 0.5) * size; // 모델 좌표 -0.5..0.5 → 칸
  const count = indices ? indices.length : positions.length / 3;
  for (let t = 0; t < count; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => (indices ? indices[t + k] : t + k) * 3);
    const ax = cell(positions[a]), az = cell(positions[a + 2]);
    const bx = cell(positions[b]), bz = cell(positions[b + 2]);
    const cx = cell(positions[c]), cz = cell(positions[c + 2]);
    const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(det) < 1e-9) continue;
    const x1 = Math.min(size - 1, Math.floor(Math.max(ax, bx, cx)));
    const z1 = Math.min(size - 1, Math.floor(Math.max(az, bz, cz)));
    for (let iz = Math.max(0, Math.floor(Math.min(az, bz, cz))); iz <= z1; iz++) {
      for (let ix = Math.max(0, Math.floor(Math.min(ax, bx, cx))); ix <= x1; ix++) {
        const u = ((bz - cz) * (ix + 0.5 - cx) + (cx - bx) * (iz + 0.5 - cz)) / det;
        const v = ((cz - az) * (ix + 0.5 - cx) + (ax - cx) * (iz + 0.5 - cz)) / det;
        const w = 1 - u - v;
        if (u < -0.01 || v < -0.01 || w < -0.01) continue;
        const y = u * positions[a + 1] + v * positions[b + 1] + w * positions[c + 1];
        if (y > grid[iz * size + ix]) grid[iz * size + ix] = y;
      }
    }
  }
  // 월드 좌표(x, z)의 지면 높이
  return (x, z) => {
    const ix = Math.floor(cell(x / MODEL_SCALE));
    const iz = Math.floor(cell(z / MODEL_SCALE));
    if (ix < 0 || iz < 0 || ix >= size || iz >= size) return null;
    const y = grid[iz * size + ix];
    return y === -Infinity ? null : y * MODEL_SCALE;
  };
}
