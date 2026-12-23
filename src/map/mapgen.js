// 절차적 맵 생성: 시드/테마 기반 결정론적 16x16 격자 (three/DOM 없음)
import { createGrid, setTile, getTile, neighbors4 } from './grid.js';
import { makeRng, randInt } from '../core/rng.js';
import { CONFIG } from '../config.js';

const THEMES = {
  ashfield: 'grass',
  thornwood: 'grass',
  crypt: 'stone',
  fortress: 'stone',
  throne: 'floor',
};

// 권역별 지형 패치: [타일 종류, 덩어리 수]
const TERRAIN = {
  ashfield: [['forest', 2], ['ruin', 2]],
  thornwood: [['forest', 6], ['water', 1]],
  crypt: [['water', 4], ['ruin', 2]],
  fortress: [['ruin', 4]],
  throne: [['ruin', 4]],
};

function baseType(themeId) {
  return THEMES[themeId] || 'floor';
}

function inPlayerArea(x, y) {
  const w = CONFIG.campaign.mapW;
  const h = CONFIG.campaign.mapH;
  return x >= 0 && x <= w - 13 && y >= h - 4 && y <= h - 1;
}

function inEnemyArea(x, y, area) {
  return x >= area.x0 && x <= area.x1 && y >= area.y0 && y <= area.y1;
}

function floodReach(grid, sx, sy) {
  const seen = new Set();
  const start = getTile(grid, sx, sy);
  if (!start || start.blocked) return seen;
  const q = [[sx, sy]];
  seen.add(`${sx},${sy}`);
  while (q.length) {
    const [x, y] = q.shift();
    for (const n of neighbors4(grid, x, y)) {
      const k = `${n.x},${n.y}`;
      if (seen.has(k)) continue;
      const t = getTile(grid, n.x, n.y);
      if (!t || t.blocked) continue;
      seen.add(k);
      q.push([n.x, n.y]);
    }
  }
  return seen;
}

export function generateMap(seed, themeId) {
  const rng = makeRng(seed);
  const w = CONFIG.campaign.mapW;
  const h = CONFIG.campaign.mapH;
  const area = CONFIG.campaign.enemyArea;
  const spawns = CONFIG.campaign.spawns;
  const btype = baseType(themeId);
  const [psx, psy] = CONFIG.campaign.playerStarts[0];
  const target = [(area.x0 + area.x1) / 2, (area.y0 + area.y1) / 2];
  const grid = createGrid(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      setTile(grid, x, y, { type: btype, h: 0, blocked: false });
    }
  }

  const obstacleCount = randInt(rng, 12, 20);
  for (let c = 0; c < obstacleCount; c++) {
    const cx = randInt(rng, 0, w - 1);
    const cy = randInt(rng, 0, h - 1);
    const type = themeId === 'crypt' ? 'water' : 'wall';
    const oh = themeId === 'crypt' ? 0 : 1;
    setTile(grid, cx, cy, { type, h: oh, blocked: true });
    const nbrs = neighbors4(grid, cx, cy);
    const n = randInt(rng, 0, 2);
    for (let i = 0; i < n; i++) {
      const p = nbrs[randInt(rng, 0, nbrs.length - 1)];
      setTile(grid, p.x, p.y, { type, h: oh, blocked: true });
    }
  }

  const hillCount = randInt(rng, 6, 11);
  for (let i = 0; i < hillCount; i++) {
    const hx = randInt(rng, 0, w - 1);
    const hy = randInt(rng, 0, h - 1);
    const t = getTile(grid, hx, hy);
    if (t && !t.blocked) setTile(grid, hx, hy, { type: 'stone', h: 1 });
  }

  for (const [type, patches] of TERRAIN[themeId] ?? []) {
    for (let i = 0; i < Math.round(patches * 1.8); i++) {
      const cx = randInt(rng, 0, w - 1);
      const cy = randInt(rng, 0, h - 1);
      for (const p of [{ x: cx, y: cy }, ...neighbors4(grid, cx, cy)]) {
        const t = getTile(grid, p.x, p.y);
        if (t && !t.blocked && t.h === 0) setTile(grid, p.x, p.y, { type });
      }
    }
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (inPlayerArea(x, y) || inEnemyArea(x, y, area)) {
        setTile(grid, x, y, { type: btype, blocked: false, h: 0 });
      }
    }
  }
  for (const s of spawns) {
    setTile(grid, s[0], s[1], { type: btype, blocked: false, h: 0 });
  }

  const spawnKeys = new Set(spawns.map(([sx, sy]) => `${sx},${sy}`));
  let placed = 0;
  for (let tries = 0; tries < 300 && placed < 2; tries++) {
    const bx = randInt(rng, 0, w - 1);
    const by = randInt(rng, 0, h - 1);
    const t = getTile(grid, bx, by);
    if (!t || t.blocked || spawnKeys.has(`${bx},${by}`)) continue;
    if (inPlayerArea(bx, by) || inEnemyArea(bx, by, area)) continue;
    setTile(grid, bx, by, { type: 'brazier', blocked: true, h: 0 });
    placed++;
  }

  for (let iter = 0; iter < 60; iter++) {
    const reached = floodReach(grid, psx, psy);
    let need = false;
    for (let y = area.y0; y <= area.y1 && !need; y++) {
      for (let x = area.x0; x <= area.x1; x++) {
        const t = getTile(grid, x, y);
        if (t && !t.blocked && !reached.has(`${x},${y}`)) {
          need = true;
          break;
        }
      }
    }
    if (!need) break;

    let best = null;
    let bestDist = Infinity;
    for (const key of reached) {
      const [rx, ry] = key.split(',').map(Number);
      for (const n of neighbors4(grid, rx, ry)) {
        const t = getTile(grid, n.x, n.y);
        if (!t || !t.blocked || reached.has(`${n.x},${n.y}`)) continue;
        const d = Math.abs(n.x - target[0]) + Math.abs(n.y - target[1]);
        if (d < bestDist) {
          bestDist = d;
          best = n;
        }
      }
    }
    if (!best) break;
    setTile(grid, best.x, best.y, { blocked: false, h: 0 });
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const t = getTile(grid, x, y);
      if (t && t.type === 'brazier' && !t.blocked) {
        setTile(grid, x, y, { type: btype, blocked: false, h: 0 });
      }
    }
  }

  return grid;
}
