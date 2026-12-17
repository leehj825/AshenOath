// pathfinding.js BFS 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid, setTile, tileKey } from '../src/map/grid.js';
import {
  reachable,
  isZocTile,
  standableTiles,
  pathTo,
} from '../src/map/pathfinding.js';

describe('reachable (BFS)', () => {
  it('open 5x5, start (2,2), move 2 => 13 diamond tiles', () => {
    const g = createGrid(5, 5);
    const r = reachable(g, { x: 2, y: 2 }, 2, 2);
    expect(r.size).toBe(13);
    expect(r.has(tileKey(2, 0))).toBe(true);
    expect(r.has(tileKey(4, 2))).toBe(true);
    expect(r.has(tileKey(0, 0))).toBe(false);
  });

  it('blocked (3,2) is absent and (4,2) is absent for move 2', () => {
    const g = createGrid(5, 5);
    setTile(g, 3, 2, { blocked: true });
    const r = reachable(g, { x: 2, y: 2 }, 2, 2);
    expect(r.has(tileKey(3, 2))).toBe(false);
    expect(r.has(tileKey(4, 2))).toBe(false);
  });

  it('h=2 at (2,1) absent with jump 1, present with jump 2', () => {
    const g1 = createGrid(5, 5);
    setTile(g1, 2, 1, { h: 2 });
    expect(reachable(g1, { x: 2, y: 2 }, 2, 1).has(tileKey(2, 1))).toBe(false);

    const g2 = createGrid(5, 5);
    setTile(g2, 2, 1, { h: 2 });
    expect(reachable(g2, { x: 2, y: 2 }, 2, 2).has(tileKey(2, 1))).toBe(true);
  });

  it('enemy unit blocks, ally does not', () => {
    const g1 = createGrid(5, 5);
    const r1 = reachable(g1, { x: 2, y: 2 }, 2, 2, {
      team: 'player',
      units: [{ x: 2, y: 1, team: 'enemy' }],
    });
    expect(r1.has(tileKey(2, 1))).toBe(false);

    const g2 = createGrid(5, 5);
    const r2 = reachable(g2, { x: 2, y: 2 }, 2, 2, {
      team: 'player',
      units: [{ x: 2, y: 1, team: 'player' }],
    });
    expect(r2.has(tileKey(2, 1))).toBe(true);
  });
});

// 7x3 격자에서 y=1 통로만 열려 있는 상태 (나머지 y는 blocked)
function corridorGrid() {
  const g = createGrid(7, 3);
  for (let x = 0; x < 7; x++) {
    setTile(g, x, 0, { blocked: true });
    setTile(g, x, 2, { blocked: true });
  }
  return g;
}

describe('reachable (ZOC)', () => {
  it('enemy in corridor blocks that tile and beyond', () => {
    const g = corridorGrid();
    const r = reachable(g, { x: 0, y: 1 }, 6, 2, {
      team: 'player',
      units: [{ x: 3, y: 1, team: 'enemy', zoc: true }],
    });
    expect(r.has(tileKey(2, 1))).toBe(true);
    expect(r.has(tileKey(3, 1))).toBe(false);
    expect(r.has(tileKey(4, 1))).toBe(false);
  });

  it('enemy beside corridor makes a zoc tile that is entered but not expanded', () => {
    const g = corridorGrid();
    const r = reachable(g, { x: 0, y: 1 }, 6, 2, {
      team: 'player',
      units: [{ x: 3, y: 2, team: 'enemy', zoc: true }],
    });
    expect(r.has(tileKey(2, 1))).toBe(true);
    expect(r.has(tileKey(3, 1))).toBe(true);
    expect(r.has(tileKey(4, 1))).toBe(false);
  });

  it('enemy with zoc false does not stop movement', () => {
    const g = corridorGrid();
    const r = reachable(g, { x: 0, y: 1 }, 6, 2, {
      team: 'player',
      units: [{ x: 3, y: 2, team: 'enemy', zoc: false }],
    });
    expect(r.has(tileKey(4, 1))).toBe(true);
  });

  it('no units reaches the far end', () => {
    const g = corridorGrid();
    const r = reachable(g, { x: 0, y: 1 }, 6, 2, {
      team: 'player',
      units: [],
    });
    expect(r.has(tileKey(6, 1))).toBe(true);
  });
});

describe('pathTo', () => {
  it('straight corridor start (0,0) move 3 target (3,0)', () => {
    const g = createGrid(4, 1);
    const r = reachable(g, { x: 0, y: 0 }, 3, 2, { team: 'player', units: [] });
    expect(pathTo(r, 3, 0)).toEqual([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
    ]);
  });

  it('returns [] for the start tile', () => {
    const g = createGrid(4, 1);
    const r = reachable(g, { x: 0, y: 0 }, 3, 2, { team: 'player', units: [] });
    expect(pathTo(r, 0, 0)).toEqual([]);
  });
});

describe('standableTiles', () => {
  it('excludes a tile occupied by an ally', () => {
    const g = createGrid(4, 1);
    const r = reachable(g, { x: 0, y: 0 }, 3, 2, { team: 'player', units: [] });
    const units = [{ x: 2, y: 0, team: 'player' }];
    const stand = standableTiles(r, units);
    expect(stand.some((t) => t.x === 2 && t.y === 0)).toBe(false);
    expect(stand.some((t) => t.x === 0 && t.y === 0)).toBe(true);
  });
});

describe('isZocTile', () => {
  it('true when a neighbor4 holds an enemy with zoc', () => {
    const g = createGrid(3, 1);
    expect(
      isZocTile(g, 1, 0, [{ x: 0, y: 0, team: 'enemy', zoc: true }], 'player')
    ).toBe(true);
    expect(
      isZocTile(g, 1, 0, [{ x: 0, y: 0, team: 'enemy', zoc: false }], 'player')
    ).toBe(false);
  });
});
