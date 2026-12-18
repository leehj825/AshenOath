// combat/actions.js 공격 시 영창 인터럽트 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import { attackUnit } from '../src/combat/actions.js';

describe('attackUnit chant interrupt', () => {
  it('goblin hits a chanting mage -> chant null and log interrupted', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 0, 0);
    const m = createUnit('m', 'mage', 1, 0);
    m.chant = { skillId: 'fireball', tx: 0, ty: 0 };
    const state = createState(grid, [g, m]);
    const r = attackUnit(state, g, m);
    expect(r.ok).toBe(true);
    expect(m.chant).toBeNull();
    expect(state.log.some((s) => /interrupted/.test(s))).toBe(true);
  });

  it('attack on a mage without chant works as before', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 0, 0);
    const m = createUnit('m', 'mage', 1, 0);
    const state = createState(grid, [g, m]);
    const r = attackUnit(state, g, m);
    expect(r.ok).toBe(true);
    expect(m.chant).toBeNull();
    expect(m.alive).toBe(true);
    expect(g.acted).toBe(true);
  });

  it('killing blow on a chanting mage (hp 1) leaves chant null', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 0, 0);
    const m = createUnit('m', 'mage', 1, 0);
    m.hp = 1;
    m.chant = { skillId: 'fireball', tx: 0, ty: 0 };
    const state = createState(grid, [g, m]);
    const r = attackUnit(state, g, m);
    expect(r.ok).toBe(true);
    expect(r.killed).toBe(true);
    expect(m.alive).toBe(false);
    expect(m.chant).toBeNull();
  });

  it('interrupted mage keeps the MP it spent', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 0, 0);
    const m = createUnit('m', 'mage', 1, 0);
    m.mp = 4;
    m.chant = { skillId: 'fireball', tx: 0, ty: 0 };
    const state = createState(grid, [g, m]);
    attackUnit(state, g, m);
    expect(m.mp).toBe(4);
  });
});
