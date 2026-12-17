// combat/actions.js getMoveTiles/moveUnit 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import { getMoveTiles, moveUnit } from '../src/combat/actions.js';

describe('getMoveTiles', () => {
  it('warrior mov4 at (0,0): includes (2,2), excludes (3,3) and own tile', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    const state = createState(grid, [w]);
    const tiles = getMoveTiles(state, w);
    expect(tiles.some((t) => t.x === 2 && t.y === 2)).toBe(true);
    expect(tiles.some((t) => t.x === 3 && t.y === 3)).toBe(false);
    expect(tiles.some((t) => t.x === 0 && t.y === 0)).toBe(false);
  });

  it('returns [] when moved or dead', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    w.moved = true;
    expect(getMoveTiles(createState(grid, [w]), w)).toEqual([]);
    w.moved = false;
    w.alive = false;
    expect(getMoveTiles(createState(grid, [w]), w)).toEqual([]);
  });
});

describe('moveUnit', () => {
  it('valid move to (2,2) succeeds, second move is already moved', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    const state = createState(grid, [w]);
    const r = moveUnit(state, w, 2, 2);
    expect(r.ok).toBe(true);
    expect(w.x).toBe(2);
    expect(w.y).toBe(2);
    expect(w.moved).toBe(true);
    expect(moveUnit(state, w, 3, 3)).toEqual({ ok: false, reason: 'already moved' });
  });

  it('unreachable target (5,5) reports unreachable and does not move', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    const state = createState(grid, [w]);
    const r = moveUnit(state, w, 5, 5);
    expect(r).toEqual({ ok: false, reason: 'unreachable' });
    expect(w.x).toBe(0);
    expect(w.y).toBe(0);
    expect(w.moved).toBe(false);
  });

  it('goblin at (1,0) blocks path to (2,0)', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    const state = createState(grid, [w, g]);
    const r = moveUnit(state, w, 2, 0);
    expect(r.ok).toBe(true);
    expect(r.path.some((t) => t.x === 1 && t.y === 0)).toBe(false);
  });
});
