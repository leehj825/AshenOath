// entities/enemyAI.js decideAction 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import { decideAction } from '../src/entities/enemyAI.js';

describe('decideAction', () => {
  it('adjacent goblin attacks without moving', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 3, 3);
    const w = createUnit('w', 'warrior', 4, 3);
    const state = createState(grid, [g, w]);
    const r = decideAction(state, g);
    expect(r.moveTo).toBe(null);
    expect(r.attack).toBe(w);
  });

  it('goblin 3 tiles away moves into range and attacks', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 0, 0);
    const w = createUnit('w', 'warrior', 3, 0);
    const state = createState(grid, [g, w]);
    const r = decideAction(state, g);
    expect(r.moveTo).not.toBe(null);
    expect(r.attack).toBe(w);
  });

  it('goblin 7 tiles away moves closer without attacking', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 0, 0);
    const w = createUnit('w', 'warrior', 7, 0);
    const state = createState(grid, [g, w]);
    const r = decideAction(state, g);
    expect(r.attack).toBe(null);
    expect(r.moveTo).not.toBe(null);
    expect(r.moveTo.x + r.moveTo.y).toBeLessThan(7);
  });

  it('goblin targets the lower-hp of two adjacent foes', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 3, 3);
    const w1 = createUnit('w1', 'warrior', 4, 3);
    const w2 = createUnit('w2', 'warrior', 2, 3);
    w1.hp = 5;
    w2.hp = 20;
    const state = createState(grid, [g, w1, w2]);
    const r = decideAction(state, g);
    expect(r.attack).toBe(w1);
  });

  it('decideAction does not mutate the unit position', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 0, 0);
    const w = createUnit('w', 'warrior', 3, 0);
    const state = createState(grid, [g, w]);
    decideAction(state, g);
    expect(g.x).toBe(0);
    expect(g.y).toBe(0);
  });
});
