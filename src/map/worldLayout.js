// 2D 월드맵 노드·지표 랜드마크·깃발 배치 좌표 (pure, no THREE)

const NODE_POSITIONS = [
  [[-11.8, 3.2], [-9.6, 3.4], [-9.0, 1.0]],
  [[-10.8, -1.6], [-8.4, -3.0], [-6.2, -4.6]],
  [[-3.4, -4.4], [-1.0, -3.0], [0.8, -4.6]],
  [[2.6, -1.2], [4.8, 0.8], [7.0, 2.4]],
  [[9.4, 0.6], [11.0, -1.8], [9.6, -4.2]],
];

const LANDMARK_POS = [
  [-12.8, 0.4],
  [-12.4, -4.8],
  [-2.4, -7.0],
  [6.4, -3.0],
  [12.4, -4.6],
];

const BANNER_POS = [
  [-10.1, -0.6],
  [-8.6, -6.0],
  [0.8, -6.4],
  [3.8, -3.0],
  [9.6, -6.4],
];

const NODE_FLAT_R = 1.1;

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
  NODE_POSITIONS,
  ZONE_CENTERS,
  LANDMARK_POS,
  BANNER_POS,
  NODE_FLAT_R,
  nodePosition,
  zoneCenter,
  landmarkPosition,
  bannerPosition,
};
