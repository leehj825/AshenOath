// worldIsland.js — pure deterministic height field for the single voxel island (M23 / 203a)
export const ISLAND_BOUNDS = { minX: -15, maxX: 15, minZ: -8, maxZ: 5.5 };

const ZONES = 5;
const ZONE_X0 = -9.6;
const ZONE_DX = 4.8;
const COL = 1.0; // flat node column half-width
const FALL = 1.5; // column-edge falloff window

const smoothstep = (e0, e1, x) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// superellipse land test with coast wobble; centred z = -1.25
function inLand(x, z) {
  const ax = Math.abs(x) / 15;
  const az = Math.abs(z + 1.25) / 7;
  const metric = Math.pow(ax, 5) + Math.pow(az, 5);
  const wobble = 0.06 * Math.sin(0.35 * x) + 0.05 * Math.cos(0.5 * z + 1.0);
  if (metric <= 1 + wobble) return true;
  // explicit strips that the superellipse alone under-covers
  if (z <= -5.5 && Math.abs(x) <= 12.5) return true; // back mountain strip
  if (Math.abs(Math.abs(x) - 13.5) <= 1.0 && z >= -4 && z <= 2) return true; // side strips
  return false;
}

// nearest zone column distance and its x-centre
function nearestCol(x) {
  let best = Infinity, zi = 0;
  for (let i = 0; i < ZONES; i++) {
    const dx = Math.abs(x - (ZONE_X0 + i * ZONE_DX));
    if (dx < best) { best = dx; zi = i; }
  }
  return { dist: best, xi: ZONE_X0 + zi * ZONE_DX };
}

function islandHeight(x, z) {
  if (!inLand(x, z)) return null;
  const { dist: dEdge, xi } = nearestCol(x);

  // flat node column: exactly 0 (includes every node position)
  if (Math.abs(x - xi) <= COL) return 0;

  // terrain shape
  const ax = Math.abs(x) / 15;
  const az = Math.abs(z + 1.25) / 7;
  const coast = Math.pow(ax, 5) + Math.pow(az, 5);
  let h = 0;
  h -= 0.2 * smoothstep(0.85, 1.05, coast);                          // beach dip at the coast
  h += 0.30 * smoothstep(-6.5, -4.5, z) * (1 - smoothstep(-4.5, -3, z)); // back ridge
  h += 0.12 * Math.sin(0.35 * x + 1.3) * Math.cos(0.3 * z);              // rolling hills
  h += 0.15 * smoothstep(11.5, 13.5, Math.abs(x)) * (1 - smoothstep(2, 4, Math.abs(z))); // side strips

  // column-edge falloff keeps neighbour steps small across the flat columns
  const fall = smoothstep(0, FALL, Math.max(0, dEdge - COL));
  h *= fall;

  const q = Math.round(h * 10) / 10;
  return Math.max(-0.2, Math.min(0.7, q));
}

export { islandHeight };
