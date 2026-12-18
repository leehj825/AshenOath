// combat/skills.js resolveChants/cancelChant 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import { resolveChants, cancelChant } from '../src/combat/skills.js';

describe('resolveChants', () => {
  it('damages a goblin (11+6-1=16), hp 4, killed false', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    g.hp = 20;
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    const state = createState(grid, [m, g]);
    const events = resolveChants(state, 'player');
    expect(events).toHaveLength(1);
    expect(events[0].casterId).toBe('m');
    expect(events[0].targetId).toBe('g');
    expect(events[0].skillId).toBe('fireball');
    expect(events[0].damage).toBe(16);
    expect(events[0].killed).toBe(false);
    expect(g.hp).toBe(4);
    expect(m.chant).toBeNull();
    expect(m.acted).toBe(true);
  });

  it('kills a goblin with hp 10', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    g.hp = 10;
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    const state = createState(grid, [m, g]);
    const events = resolveChants(state, 'player');
    expect(events[0].killed).toBe(true);
    expect(g.alive).toBe(false);
    expect(g.hp).toBe(0);
  });

  it('fizzles when goblin moved away from the tile', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    g.x = 5;
    g.y = 5;
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    const state = createState(grid, [m, g]);
    const events = resolveChants(state, 'player');
    expect(events[0].targetId).toBeNull();
    expect(events[0].damage).toBeNull();
    expect(events[0].killed).toBe(false);
  });

  it('fizzles when a friendly stands on the target tile', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const w = createUnit('w', 'warrior', 3, 0);
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    const state = createState(grid, [m, w]);
    const events = resolveChants(state, 'player');
    expect(events[0].targetId).toBeNull();
    expect(events[0].killed).toBe(false);
  });

  it('clears chant and marks acted after resolve', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    const state = createState(grid, [m, g]);
    resolveChants(state, 'player');
    expect(m.chant).toBeNull();
    expect(m.acted).toBe(true);
  });

  it('does not touch a player mage chant when resolving enemy team', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin', 3, 0);
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    const state = createState(grid, [m, g]);
    const events = resolveChants(state, 'enemy');
    expect(events).toHaveLength(0);
    expect(m.chant).toEqual({ skillId: 'fireball', tx: 3, ty: 0 });
    expect(m.acted).toBe(false);
  });

  it('clears the target chant when it is hit and survives', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    const g = createUnit('g', 'goblin_shaman', 3, 0);
    g.hp = 30;
    g.chant = { skillId: 'fireball', tx: 0, ty: 0 };
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    const state = createState(grid, [m, g]);
    resolveChants(state, 'player');
    expect(g.chant).toBeNull();
    expect(state.log).toContain('고블린 주술사 chant interrupted');
  });

  it('clears a dead unit leftover chant and skips it', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    m.alive = false;
    const state = createState(grid, [m]);
    const events = resolveChants(state, 'player');
    expect(events).toHaveLength(0);
    expect(m.chant).toBeNull();
  });
});

describe('cancelChant', () => {
  it('returns true then false', () => {
    const grid = createGrid(8, 8);
    const m = createUnit('m', 'mage', 0, 0);
    m.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    const state = createState(grid, [m]);
    expect(cancelChant(state, m)).toBe(true);
    expect(m.chant).toBeNull();
    expect(cancelChant(state, m)).toBe(false);
  });
});
