// combat/skills.js canUseSkill/getSkillTargets 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import { canUseSkill, getSkillTargets } from '../src/combat/skills.js';

describe('canUseSkill', () => {
  it('mage can use fireball at full mp', () => {
    const m = createUnit('m', 'mage', 0, 0);
    expect(canUseSkill(m, 'fireball')).toBe(true);
  });

  it('false when mp insufficient (fireball costs 8, mage mp 7)', () => {
    const m = createUnit('m', 'mage', 0, 0);
    m.mp = 7;
    expect(canUseSkill(m, 'fireball')).toBe(false);
  });

  it('false when acted', () => {
    const m = createUnit('m', 'mage', 0, 0);
    m.acted = true;
    expect(canUseSkill(m, 'fireball')).toBe(false);
  });

  it('false when chanting', () => {
    const m = createUnit('m', 'mage', 0, 0);
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    expect(canUseSkill(m, 'fireball')).toBe(false);
  });

  it('warrior cannot use fireball (no skill)', () => {
    const w = createUnit('w', 'warrior', 0, 0);
    expect(canUseSkill(w, 'fireball')).toBe(false);
  });
});

describe('getSkillTargets (damage)', () => {
  it('fireball range 2-4: goblin at distance 3 is a target', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    expect(getSkillTargets(createState(grid, [m, g]), m, 'fireball')).toEqual([g]);
  });

  it('goblin at distance 1 (below rangeMin) is not a target', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    expect(getSkillTargets(createState(grid, [m, g]), m, 'fireball')).toEqual([]);
  });

  it('goblin at distance 6 (above rangeMax) is not a target', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 6, 0);
    expect(getSkillTargets(createState(grid, [m, g]), m, 'fireball')).toEqual([]);
  });
});

describe('getSkillTargets (heal)', () => {
  it('heal range 1-3: wounded same-team warrior at distance 2 is a target', () => {
    const grid = createGrid(8, 8);
    const c = createUnit('c', 'cleric', 0, 0);
    const w = createUnit('w', 'warrior', 2, 0);
    w.hp = 10;
    expect(getSkillTargets(createState(grid, [c, w]), c, 'heal')).toEqual([w]);
  });

  it('full-hp same-team warrior is not a target', () => {
    const grid = createGrid(8, 8);
    const c = createUnit('c', 'cleric', 0, 0);
    const w = createUnit('w', 'warrior', 2, 0);
    expect(getSkillTargets(createState(grid, [c, w]), c, 'heal')).toEqual([]);
  });

  it('enemy goblin is never a heal target', () => {
    const grid = createGrid(8, 8);
    const c = createUnit('c', 'cleric', 0, 0);
    const g = createUnit('g', 'goblin', 1, 0);
    g.hp = 1;
    expect(getSkillTargets(createState(grid, [c, g]), c, 'heal')).toEqual([]);
  });
});
