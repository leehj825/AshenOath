// 2D 월드맵 노드·지표 랜드마크·깃발 배치 좌표 (pure, no THREE)

const WORLD_SCALE = 1.8; // 월드 전체를 키우는 배율(좌표만; 노드·구조물 크기는 그대로)
const WORLD_CZ = -1.25 * WORLD_SCALE;
const sp = ([x, z]) => [x * WORLD_SCALE, z * WORLD_SCALE];
const sc2 = (arr) => arr.map(sp);

const NODE_POSITIONS = [
  [[-11.8, 3.2], [-9.6, 3.4], [-9.0, 1.0]],
  [[-10.8, -1.6], [-8.4, -3.0], [-6.2, -4.6]],
  [[-3.4, -4.4], [-1.0, -3.0], [0.8, -4.6]],
  [[2.6, -1.2], [4.8, 0.8], [7.0, 2.4]],
  [[9.4, 0.6], [11.0, -1.8], [9.6, -4.2]],
].map(sc2);

const LANDMARK_POS = [
  [-12.8, 0.4],
  [-12.4, -4.8],
  [-2.4, -7.0],
  [6.4, -3.0],
  [12.4, -4.6],
].map(sp);

const BANNER_POS = [
  [-10.1, -0.6],
  [-8.6, -6.0],
  [0.8, -6.4],
  [3.8, -3.0],
  [9.6, -6.4],
].map(sp);

const NODE_FLAT_R = 1.1;
const ENDLESS_POS = [12.5 * WORLD_SCALE, 0];

// 지형이 비켜 가는 물길(강: 권역 1·2 사이, 용암: 요새 뒤)
const RIVER_PATH = [
  [-4.8, -9], [-4.9, -6.5], [-4.8, -4.5], [-5.4, -2.5], [-4.6, -0.5],
  [-5.0, 1.5], [-4.2, 3.5], [-4.6, 7],
].map(sp);
const LAVA_PATH = [
  [4.4, -8.5], [4.0, -6.0], [4.6, -4.4], [3.9, -3.2], [3.8, -2.6],
].map(sp);

function segDist(px, pz, a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((px - a[0]) * dx + (pz - a[1]) * dz) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a[0] + dx * t), pz - (a[1] + dz * t));
}

function polyDist(px, pz, path) {
  let best = Infinity;
  for (let i = 1; i < path.length; i += 1) best = Math.min(best, segDist(px, pz, path[i - 1], path[i]));
  return best;
}

// 길: 권역 안 노드끼리 + 이전 권역 보스(2번) -> 다음 권역 첫 노드
const ROAD_LINKS = [];
for (let zi = 0; zi < NODE_POSITIONS.length; zi += 1) {
  for (let ni = 1; ni < 3; ni += 1) ROAD_LINKS.push([NODE_POSITIONS[zi][ni - 1], NODE_POSITIONS[zi][ni]]);
  if (zi > 0) ROAD_LINKS.push([NODE_POSITIONS[zi - 1][2], NODE_POSITIONS[zi][0]]);
}

function roadDist(x, z) {
  let best = Infinity;
  for (const l of ROAD_LINKS) best = Math.min(best, segDist(x, z, l[0], l[1]));
  return best;
}

function nearestNodeDist(x, z) {
  let best = Math.hypot(x - ENDLESS_POS[0], z - ENDLESS_POS[1]);
  for (const zn of NODE_POSITIONS) for (const p of zn) best = Math.min(best, Math.hypot(x - p[0], z - p[1]));
  return best;
}

function nearestLandmarkDist(x, z) {
  let best = Infinity;
  for (const p of LANDMARK_POS) best = Math.min(best, Math.hypot(x - p[0], z - p[1]));
  return best;
}

function mean(nodes) {
  let sx = 0;
  let sz = 0;
  for (const p of nodes) {
    sx += p[0];
    sz += p[1];
  }
  return Object.freeze([sx / nodes.length, sz / nodes.length]);
}

const ZONE_CENTERS = NODE_POSITIONS.map(z => mean(z));

function nodePosition(zi, ni) {
  return NODE_POSITIONS[zi][ni].slice();
}

function zoneCenter(zi) {
  return ZONE_CENTERS[zi].slice();
}

function landmarkPosition(zi) {
  return LANDMARK_POS[zi].slice();
}

function bannerPosition(zi) {
  return BANNER_POS[zi].slice();
}

export {
  WORLD_SCALE,
  WORLD_CZ,
  NODE_POSITIONS,
  ZONE_CENTERS,
  LANDMARK_POS,
  BANNER_POS,
  NODE_FLAT_R,
  ENDLESS_POS,
  RIVER_PATH,
  LAVA_PATH,
  ROAD_LINKS,
  segDist,
  polyDist,
  roadDist,
  nearestNodeDist,
  nearestLandmarkDist,
  nodePosition,
  zoneCenter,
  landmarkPosition,
  bannerPosition,
};
