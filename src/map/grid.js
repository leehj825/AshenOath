// 순수 격자 데이터: 타일 생성/조회·인덱스·이웃·맨해튼 거리 (three/DOM 없음)
import { CONFIG } from '../config.js';

export function createGrid(w, h) {
  const tiles = new Array(w * h);
  for (let i = 0; i < tiles.length; i++) {
    tiles[i] = { type: 'floor', h: 0, blocked: false };
  }
  return { w, h, tiles };
}

export function inBounds(grid, x, y) {
  return x >= 0 && y >= 0 && x < grid.w && y < grid.h;
}

export function getTile(grid, x, y) {
  if (!inBounds(grid, x, y)) return null;
  return grid.tiles[y * grid.w + x];
}

export function setTile(grid, x, y, patch) {
  const tile = getTile(grid, x, y);
  if (tile) Object.assign(tile, patch);
  return grid;
}

export function tileKey(x, y) {
  return `${x},${y}`;
}

export function neighbors4(grid, x, y) {
  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  const out = [];
  for (const [dx, dy] of dirs) {
    const nx = x + dx;
    const ny = y + dy;
    if (inBounds(grid, nx, ny)) out.push({ x: nx, y: ny });
  }
  return out;
}

export function manhattan(ax, ay, bx, by) {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function tileToWorld(x, y, h = 0) {
  return { x: x * CONFIG.TILE, y: h * CONFIG.HEIGHT_STEP, z: y * CONFIG.TILE };
}

export function terrainAt(grid, x, y) {
  const tile = getTile(grid, x, y);
  return CONFIG.terrain[tile?.type] ?? CONFIG.terrain.floor;
}
