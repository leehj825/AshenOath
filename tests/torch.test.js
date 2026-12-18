// 횃불/시야 단위 테스트 (torch.js)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createState, createUnit } from '../src/core/state.js';
import { sightRadius, visibleSet, isVisible, drainTorch, refillTorch } from '../src/core/torch.js';

function stateWith(units, torch) {
  const grid = createGrid(12, 12);
  const s = createState(grid, units);
  s.torch = torch;
  return s;
}

describe('sightRadius', () => {
  it('torch 10 -> 9', () => expect(sightRadius(stateWith([], 10))).toBe(9));
  it('torch 0 -> 3', () => expect(sightRadius(stateWith([], 0))).toBe(3));
  it('torch 5 -> 6', () => expect(sightRadius(stateWith([], 5))).toBe(6));
});

describe('visibleSet / isVisible', () => {
  it('player at (0,0) torch 0 gives radius 3', () => {
    const u = createUnit('p', 'warrior', 0, 0, 'P');
    const s = stateWith([u], 0);
    expect(isVisible(s, 3, 0)).toBe(true);
    expect(isVisible(s, 4, 0)).toBe(false);
    expect(isVisible(s, 2, 1)).toBe(true);
  });

  it('a second player unit extends the set', () => {
    const p1 = createUnit('p1', 'warrior', 0, 0, 'P1');
    const p2 = createUnit('p2', 'archer', 10, 0, 'P2');
    const s = stateWith([p1, p2], 0);
    const set = visibleSet(s);
    expect(set.has('3,0')).toBe(true);
    expect(set.has('7,0')).toBe(true);
  });

  it('dead player units give no sight', () => {
    const u = createUnit('p', 'warrior', 0, 0, 'P');
    u.alive = false;
    const s = stateWith([u], 10);
    expect(visibleSet(s).size).toBe(0);
  });

  it('enemy units give no sight', () => {
    const e = createUnit('e', 'goblin', 0, 0, 'E');
    const s = stateWith([e], 10);
    expect(visibleSet(s).size).toBe(0);
  });
});

describe('drainTorch / refillTorch', () => {
  it('drainTorch never goes below 0', () => {
    const s = stateWith([], 10);
    for (let i = 0; i < 12; i++) drainTorch(s);
    expect(s.torch).toBe(0);
  });

  it('refillTorch caps at max', () => {
    const s = stateWith([], 10);
    expect(refillTorch(s, 4)).toBe(10);
  });
});
