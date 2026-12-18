// entities/enemyAI.js decideAction / decideCast 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import { decideAction, decideCast } from '../src/entities/enemyAI.js';
import { manhattan } from '../src/map/grid.js';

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

  it('goblin prefers the chanting foe over a lower-hp adjacent warrior', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 3, 3);
    const mage = createUnit('m', 'mage', 4, 3);
    const w = createUnit('w', 'warrior', 2, 3);
    mage.chant = { skillId: 'fireball', tx: 3, ty: 3 };
    mage.hp = 20;
    w.hp = 5;
    const state = createState(grid, [g, mage, w]);
    const r = decideAction(state, g);
    expect(r.attack).toBe(mage);
  });
});

describe('decideAction — team-agnostic (player side)', () => {
  function stateWith(player, enemy) {
    const s = createState(createGrid(8, 8));
    s.units = [
      createUnit('w', 'warrior', player.x, player.y, '전사'),
      createUnit('g', 'goblin', enemy.x, enemy.y, '고블린'),
    ];
    return s;
  }

  it('player warrior adjacent to enemy goblin attacks it', () => {
    const s = stateWith({ x: 3, y: 2 }, { x: 4, y: 2 });
    const r = decideAction(s, s.units[0]);
    expect(r.moveTo).toBe(null);
    expect(r.attack).toBe(s.units[1]);
  });

  it('player warrior 6 tiles away moves closer to the goblin', () => {
    const s = stateWith({ x: 0, y: 2 }, { x: 6, y: 2 });
    const r = decideAction(s, s.units[0]);
    expect(r.attack).toBe(null);
    expect(r.moveTo).not.toBe(null);
    expect(manhattan(0, 2, r.moveTo.x, r.moveTo.y)).toBeLessThan(6);
  });
});

describe('decideCast', () => {
  it('goblin_shaman casts fireball at an in-range warrior', () => {
    const grid = createGrid(8, 8);
    const shaman = createUnit('s', 'goblin_shaman', 3, 3);
    const w = createUnit('w', 'warrior', 6, 3);
    const state = createState(grid, [shaman, w]);
    const r = decideCast(state, shaman);
    expect(r).toEqual({ skillId: 'fireball', tx: 6, ty: 3 });
  });

  it('goblin_shaman returns null when the foe is out of fireball range', () => {
    const grid = createGrid(8, 8);
    const shaman = createUnit('s', 'goblin_shaman', 3, 3);
    const w = createUnit('w', 'warrior', 4, 3);
    const state = createState(grid, [shaman, w]);
    expect(decideCast(state, shaman)).toBe(null);
  });

  it('goblin_shaman returns null when it lacks the mp to cast', () => {
    const grid = createGrid(8, 8);
    const shaman = createUnit('s', 'goblin_shaman', 3, 3);
    shaman.mp = 4;
    const w = createUnit('w', 'warrior', 6, 3);
    const state = createState(grid, [shaman, w]);
    expect(decideCast(state, shaman)).toBe(null);
  });

  it('a goblin without skills returns null', () => {
    const grid = createGrid(8, 8);
    const g = createUnit('g', 'goblin', 3, 3);
    const w = createUnit('w', 'warrior', 4, 3);
    const state = createState(grid, [g, w]);
    expect(decideCast(state, g)).toBe(null);
  });

  it('decideCast prefers the chanting foe over a lower-hp foe in range', () => {
    const grid = createGrid(8, 8);
    const shaman = createUnit('s', 'goblin_shaman', 3, 3);
    const mage = createUnit('m', 'mage', 6, 3);
    const w = createUnit('w', 'warrior', 0, 3);
    mage.chant = { skillId: 'fireball', tx: 3, ty: 3 };
    mage.hp = 15;
    w.hp = 5;
    const state = createState(grid, [shaman, mage, w]);
    const r = decideCast(state, shaman);
    expect(r).toEqual({ skillId: 'fireball', tx: 6, ty: 3 });
  });
});
