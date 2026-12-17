// grid.js 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import {
  createGrid,
  inBounds,
  getTile,
  setTile,
  tileKey,
  neighbors4,
  manhattan,
} from '../src/map/grid.js';

describe('grid', () => {
  it('createGrid(3,2) makes 6 distinct tiles', () => {
    const g = createGrid(3, 2);
    expect(g.tiles.length).toBe(6);
    expect(g.tiles[0]).not.toBe(g.tiles[1]);
    expect(g.w).toBe(3);
    expect(g.h).toBe(2);
  });

  it('getTile(-1,0) is null and inBounds false', () => {
    const g = createGrid(3, 2);
    expect(getTile(g, -1, 0)).toBeNull();
    expect(inBounds(g, -1, 0)).toBe(false);
  });

  it('setTile changes only one tile', () => {
    const g = createGrid(3, 2);
    setTile(g, 1, 1, { blocked: true, type: 'wall' });
    expect(g.tiles[1 * 3 + 1].blocked).toBe(true);
    expect(g.tiles[1 * 3 + 1].type).toBe('wall');
    expect(g.tiles[0].blocked).toBe(false);
  });

  it('neighbors4 at corner (0,0) of 3x3', () => {
    const g = createGrid(3, 3);
    expect(neighbors4(g, 0, 0)).toEqual([
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ]);
  });

  it('neighbors4 at (1,1) returns 4 in order', () => {
    const g = createGrid(3, 3);
    expect(neighbors4(g, 1, 1)).toEqual([
      { x: 1, y: 0 },
      { x: 2, y: 1 },
      { x: 1, y: 2 },
      { x: 0, y: 1 },
    ]);
  });

  it('tileKey(2,5) === "2,5"', () => {
    expect(tileKey(2, 5)).toBe('2,5');
  });

  it('manhattan(0,0,3,4) === 7', () => {
    expect(manhattan(0, 0, 3, 4)).toBe(7);
  });
});
