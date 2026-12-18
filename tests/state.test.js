// Tests for src/core/state.js
import { describe, it, expect } from 'vitest';
import { createUnit, createState, unitAt, aliveUnits } from '../src/core/state.js';
import { createGrid } from '../src/map/grid.js';

describe('createUnit', () => {
  it('warrior: hp 40, team player, zoc true, alive true, chant null', () => {
    const u = createUnit('a', 'warrior', 1, 2);
    expect(u.hp).toBe(40);
    expect(u.maxHp).toBe(40);
    expect(u.team).toBe('player');
    expect(u.zoc).toBe(true);
    expect(u.alive).toBe(true);
    expect(u.chant).toBeNull();
    expect(u.name).toBe('전사');
  });

  it('custom name overrides class name', () => {
    expect(createUnit('g', 'goblin', 0, 0, 'Gob').name).toBe('Gob');
  });

  it('unknown class throws', () => {
    expect(() => createUnit('x', 'nope', 0, 0)).toThrow('unknown class nope');
  });

  it('mage unit gets a fresh copy of class skills', () => {
    const u = createUnit('m', 'mage', 0, 0);
    expect(u.skills).toEqual(['fireball']);
    u.skills.push('x');
    expect(createUnit('m2', 'mage', 0, 0).skills).toEqual(['fireball']);
  });
});

describe('createState', () => {
  it('starts with an empty events array', () => {
    expect(createState(createGrid(2, 2), []).events).toEqual([]);
  });
});

describe('state lookups', () => {
  it('unitAt finds a unit, null for empty tile and dead unit', () => {
    const grid = createGrid(4, 4);
    const a = createUnit('a', 'warrior', 1, 2);
    const b = createUnit('b', 'goblin', 3, 3);
    b.alive = false;
    const state = createState(grid, [a, b]);
    expect(unitAt(state, 1, 2)).toBe(a);
    expect(unitAt(state, 0, 0)).toBeNull();
    expect(unitAt(state, 3, 3)).toBeNull();
  });

  it('aliveUnits filters by team and drops dead', () => {
    const grid = createGrid(4, 4);
    const w = createUnit('w', 'warrior', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    const o = createUnit('o', 'orc', 2, 0);
    o.alive = false;
    const state = createState(grid, [w, g, o]);
    expect(aliveUnits(state, 'enemy')).toEqual([g]);
    expect(aliveUnits(state, 'player')).toEqual([w]);
    expect(aliveUnits(state)).toEqual([w, g]);
  });
});
