// 순수 보충 증원 단위 테스트 (reinforce.js)
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createState, createUnit } from '../src/core/state.js';
import { reinforceChance, rollReinforcement } from '../src/core/reinforce.js';

function makeState(turn, torch, extra = {}) {
  const grid = createGrid(12, 12);
  const s = createState(grid, extra.units ?? [], { spawns: extra.spawns ?? [] });
  s.turn = turn;
  s.torch = torch;
  s.reinforced = extra.reinforced ?? 0;
  return s;
}

describe('reinforceChance', () => {
  it('turn 3, torch 10 -> 0.08', () => expect(reinforceChance(makeState(3, 10))).toBeCloseTo(0.08));
  it('turn 6, torch 10 -> 0.32', () => expect(reinforceChance(makeState(6, 10))).toBeCloseTo(0.32));
  it('turn 6, torch 3 -> 0.62 (capped at 0.6)', () => expect(reinforceChance(makeState(6, 3))).toBeCloseTo(0.6));
  it('turn 30 caps at 0.6', () => expect(reinforceChance(makeState(30, 10))).toBeCloseTo(0.6));
  it('extra 0.2 adds 0.2 at turn 6', () => expect(reinforceChance(makeState(6, 10), 0.2)).toBeCloseTo(0.52));
  it('reinforced 6 -> 0', () => expect(reinforceChance(makeState(6, 10, { reinforced: 6 }))).toBe(0));
});

describe('rollReinforcement', () => {
  it('() => 0 at turn 10 spawns a goblin at (11,0)', () => {
    const s = makeState(10, 10, { spawns: [{ x: 11, y: 0 }] });
    const unit = rollReinforcement(s, () => 0);
    expect(unit).not.toBeNull();
    expect(unit.id).toBe('r0');
    expect(unit.x).toBe(11);
    expect(unit.y).toBe(0);
    expect(s.reinforced).toBe(1);
    expect(s.units).toContain(unit);
  });

  it('() => 0.99 returns null and adds nothing', () => {
    const s = makeState(10, 10, { spawns: [{ x: 11, y: 0 }] });
    const before = s.units.length;
    const unit = rollReinforcement(s, () => 0.99);
    expect(unit).toBeNull();
    expect(s.units.length).toBe(before);
    expect(s.reinforced).toBe(0);
  });

  it('occupied spawn is skipped -> null when it is the only spawn', () => {
    const occ = createUnit('occ', 'warrior', 11, 0, 'OCC');
    const s = makeState(10, 10, { units: [occ], spawns: [{ x: 11, y: 0 }] });
    expect(rollReinforcement(s, () => 0)).toBeNull();
  });

  it('two spawns, first occupied -> uses the second', () => {
    const occ = createUnit('occ', 'warrior', 0, 0, 'OCC');
    const s = makeState(10, 10, { units: [occ], spawns: [{ x: 0, y: 0 }, { x: 5, y: 5 }] });
    const unit = rollReinforcement(s, () => 0);
    expect(unit).not.toBeNull();
    expect(unit.x).toBe(5);
    expect(unit.y).toBe(5);
  });
});
