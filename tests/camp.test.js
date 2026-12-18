// 순수 야영 단위 테스트 (camp.js)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createState, createUnit } from '../src/core/state.js';
import { canCamp, doCamp } from '../src/core/camp.js';

function base() {
  const grid = createGrid(12, 12);
  const s = createState(grid, [], { spawns: [{ x: 11, y: 0 }], rng: () => 0.99 });
  return s;
}

function withEnemies(enemy) {
  const s = base();
  s.units.push(createUnit('w', 'warrior', 0, 0, 'Warrior'));
  if (enemy) s.units.push(createUnit('g', 'goblin', enemy.x, enemy.y, 'Goblin'));
  return s;
}

describe('canCamp', () => {
  it('far enemy at (11,11) -> ok', () => {
    expect(canCamp(withEnemies({ x: 11, y: 11 }))).toEqual({ ok: true });
  });
  it('enemy at (3,0) -> enemies near', () => {
    expect(canCamp(withEnemies({ x: 3, y: 0 })).reason).toBe('enemies near');
  });
  it('enemy at distance 7 -> ok', () => {
    expect(canCamp(withEnemies({ x: 7, y: 0 })).ok).toBe(true);
  });
  it('enemy at distance 6 -> enemies near', () => {
    expect(canCamp(withEnemies({ x: 6, y: 0 })).reason).toBe('enemies near');
  });
  it('campsLeft 0 -> no camps left', () => {
    const s = withEnemies({ x: 11, y: 11 });
    s.campsLeft = 0;
    expect(canCamp(s).reason).toBe('no camps left');
  });
  it('phase enemy -> not player phase', () => {
    const s = withEnemies({ x: 11, y: 11 });
    s.phase = 'enemy';
    expect(canCamp(s).reason).toBe('not player phase');
  });
  it('winner set -> game over', () => {
    const s = withEnemies({ x: 11, y: 11 });
    s.winner = 'player';
    expect(canCamp(s).reason).toBe('game over');
  });
});

describe('doCamp', () => {
  it('heals, refills torch, advances turn, uses a camp', () => {
    const s = withEnemies({ x: 11, y: 11 });
    s.units[0].hp = 10;
    s.units[0].maxHp = 40;
    s.units[0].chant = { skillId: 'fireball', tx: 1, ty: 1 };
    const mage = createUnit('m', 'mage', 1, 0, 'Mage');
    mage.mp = 3;
    s.units.push(mage);
    s.torch = 4;
    s.turn = 5;
    s.campsLeft = 2;
    const res = doCamp(s);
    expect(res.ok).toBe(true);
    expect(s.units[0].hp).toBe(22);
    expect(s.units[0].chant).toBeNull();
    expect(mage.mp).toBe(20);
    expect(s.torch).toBe(7);
    expect(s.turn).toBe(6);
    expect(s.campsLeft).toBe(1);
    expect(s.log[s.log.length - 1]).toBe('The party rests at camp');
  });

  it('hp never exceeds maxHp', () => {
    const s = withEnemies({ x: 11, y: 11 });
    s.units[0].hp = 40;
    const res = doCamp(s);
    expect(res.ok).toBe(true);
    expect(s.units[0].hp).toBe(40);
  });

  it('two camps then a third -> no camps left', () => {
    const s = withEnemies({ x: 11, y: 11 });
    s.campsLeft = 2;
    expect(doCamp(s).ok).toBe(true);
    expect(doCamp(s).ok).toBe(true);
    expect(canCamp(s).reason).toBe('no camps left');
  });

  it('rng () => 0 at turn 8 returns a reinforcement in units', () => {
    const s = withEnemies({ x: 11, y: 11 });
    s.rng = () => 0;
    s.turn = 8;
    const res = doCamp(s);
    expect(res.ok).toBe(true);
    expect(res.reinforcement).not.toBeNull();
    expect(s.units).toContain(res.reinforcement);
  });
});

export default { base, withEnemies };
