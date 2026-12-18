// combat/skills.js useSkill 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import { useSkill } from '../src/combat/skills.js';

describe('useSkill (chant: fireball)', () => {
  it('fires fireball, sets chant, pays mp, marks acted, target unchanged', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    const state = createState(grid, [m, g]);
    const gHp = g.hp;
    const r = useSkill(state, m, 'fireball', 3, 0);
    expect(r.ok).toBe(true);
    expect(r.chanting).toBe(true);
    expect(m.mp).toBe(12);
    expect(m.acted).toBe(true);
    expect(m.chant).toEqual({ skillId: 'fireball', tx: 3, ty: 0 });
    expect(g.hp).toBe(gHp);
  });

  it('second call returns cannot use', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    const state = createState(grid, [m, g]);
    useSkill(state, m, 'fireball', 3, 0);
    expect(useSkill(state, m, 'fireball', 3, 0)).toEqual({ ok: false, reason: 'cannot use' });
  });

  it('invalid target tile leaves mp and acted untouched', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    const state = createState(grid, [m, g]);
    expect(useSkill(state, m, 'fireball', 5, 5)).toEqual({ ok: false, reason: 'invalid target' });
    expect(m.mp).toBe(20);
    expect(m.acted).toBe(false);
  });
});

describe('useSkill (instant heal)', () => {
  it('heals partial amount, pays mp, marks acted', () => {
    const grid = createGrid(8, 8);
    const c = createUnit('c', 'cleric', 0, 0);
    const w = createUnit('w', 'warrior', 2, 0);
    w.hp = 5;
    const state = createState(grid, [c, w]);
    const r = useSkill(state, c, 'heal', 2, 0);
    expect(r.ok).toBe(true);
    expect(r.chanting).toBe(false);
    expect(r.amount).toBe(16);
    expect(w.hp).toBe(21);
    expect(c.mp).toBe(10);
  });

  it('heals capped at maxHp', () => {
    const grid = createGrid(8, 8);
    const c = createUnit('c', 'cleric', 0, 0);
    const w = createUnit('w', 'warrior', 2, 0);
    w.hp = 38;
    const state = createState(grid, [c, w]);
    const r = useSkill(state, c, 'heal', 2, 0);
    expect(r.amount).toBe(2);
    expect(w.hp).toBe(40);
  });
});
