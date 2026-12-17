// 데모 지도 & tileToWorld 테스트 (pure)
import { describe, it, expect } from 'vitest';
import { createDemoMap } from '../src/map/demoMap.js';
import { getTile, tileToWorld } from '../src/map/grid.js';

describe('createDemoMap', () => {
  const grid = createDemoMap();

  it('is 12x12', () => {
    expect(grid.w).toBe(12);
    expect(grid.h).toBe(12);
  });

  it('tile (3,3) is a blocked wall', () => {
    const t = getTile(grid, 3, 3);
    expect(t.type).toBe('wall');
    expect(t.blocked).toBe(true);
  });

  it('tile (5,4) has height 2', () => {
    expect(getTile(grid, 5, 4).h).toBe(2);
  });

  it('tile (0,0) is grass', () => {
    expect(getTile(grid, 0, 0).type).toBe('grass');
  });
});

describe('tileToWorld', () => {
  it('converts tile to world coords', () => {
    expect(tileToWorld(2, 3, 2)).toEqual({ x: 2, y: 1, z: 3 });
  });
});
