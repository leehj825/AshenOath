// pathfinding.js BFS 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid, setTile, tileKey } from '../src/map/grid.js';
import { reachable } from '../src/map/pathfinding.js';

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
