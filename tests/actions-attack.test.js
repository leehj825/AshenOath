// combat/actions.js calcDamage/getAttackTargets/attackUnit/waitUnit 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid, setTile } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import {
  calcDamage,
  getAttackTargets,
  attackUnit,
  waitUnit,
} from '../src/combat/actions.js';

describe('calcDamage', () => {
  it('warrior(atk10) vs goblin(def2) flat -> 8', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    const state = createState(grid, [w, g]);
    expect(calcDamage(state, w, g)).toBe(8);
  });

  it('attacker on h1 tile vs target h0 -> 9', () => {
    const grid = createGrid(6, 6);
    setTile(grid, 0, 0, { h: 1 });
    const w = createUnit('w', 'warrior', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    const state = createState(grid, [w, g]);
    expect(calcDamage(state, w, g)).toBe(9);
  });

  it('target on higher tile -> 7', () => {
    const grid = createGrid(6, 6);
    setTile(grid, 1, 0, { h: 1 });
    const w = createUnit('w', 'warrior', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    const state = createState(grid, [w, g]);
    expect(calcDamage(state, w, g)).toBe(7);
  });

  it('goblin(atk7) vs dwarf(def10) -> minimum 1', () => {
    const grid = createGrid(6, 6);
    const g = createUnit('g', 'goblin', 0, 0);
    const d = createUnit('d', 'dwarf', 1, 0);
    const state = createState(grid, [g, d]);
    expect(calcDamage(state, g, d)).toBe(1);
  });
});

describe('getAttackTargets', () => {
  it('archer range 2-4: distance 1 no target, distance 3 has target', () => {
    const grid = createGrid(6, 6);
    const a = createUnit('a', 'archer', 0, 0);
    const g1 = createUnit('g1', 'goblin', 1, 0);
    expect(getAttackTargets(createState(grid, [a, g1]), a)).toEqual([]);
    const g2 = createUnit('g2', 'goblin', 3, 0);
    expect(getAttackTargets(createState(grid, [a, g2]), a)).toContain(g2);
  });

  it('empty when acted or dead', () => {
    const grid = createGrid(6, 6);
    const a = createUnit('a', 'archer', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    a.acted = true;
    expect(getAttackTargets(createState(grid, [a, g]), a)).toEqual([]);
    a.acted = false;
    a.alive = false;
    expect(getAttackTargets(createState(grid, [a, g]), a)).toEqual([]);
  });
});

describe('attackUnit', () => {
  it('kills a goblin with hp 5 (alive false, killed true)', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    g.hp = 5;
    const state = createState(grid, [w, g]);
    const r = attackUnit(state, w, g);
    expect(r.ok).toBe(true);
    expect(r.killed).toBe(true);
    expect(g.alive).toBe(false);
    expect(g.hp).toBe(0);
    expect(w.acted).toBe(true);
    expect(state.log.some((s) => /for 8/.test(s))).toBe(true);
  });

  it('second attack by same unit returns "already acted"', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    g.hp = 5;
    const state = createState(grid, [w, g]);
    attackUnit(state, w, g);
    expect(attackUnit(state, w, g)).toEqual({ ok: false, reason: 'already acted' });
  });

  it('out of range when target not in getAttackTargets', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    const g = createUnit('g', 'goblin', 5, 0);
    const state = createState(grid, [w, g]);
    expect(attackUnit(state, w, g)).toEqual({ ok: false, reason: 'out of range' });
  });
});

describe('waitUnit', () => {
  it('sets acted and moved true', () => {
    const grid = createGrid(6, 6);
    const w = createUnit('w', 'warrior', 0, 0);
    waitUnit(w);
    expect(w.acted).toBe(true);
    expect(w.moved).toBe(true);
  });
});
