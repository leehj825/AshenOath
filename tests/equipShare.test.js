// 아이템은 가진 수만큼만 장착할 수 있다
import { describe, it, expect } from 'vitest';
import { takeItem, spareCount, dedupeEquipment } from '../src/core/equipment.js';

const unit = (id) => ({ id, atk: 10, def: 5, mag: 0, res: 0, mov: 4, hp: 20, maxHp: 20, mp: 0, maxMp: 0, equipment: { weapon: null, armor: null, charm: null } });

describe('equipment copies', () => {
  it('moves the only copy instead of duplicating it', () => {
    const a = unit('a'), b = unit('b'), party = [a, b];
    takeItem(['w_ash_sword'], party, a, 'w_ash_sword');
    expect(a.atk).toBe(13);
    takeItem(['w_ash_sword'], party, b, 'w_ash_sword');
    expect(a.equipment.weapon).toBe(null);
    expect(a.atk).toBe(10);
    expect(b.atk).toBe(13);
  });

  it('lets two units wear two copies', () => {
    const a = unit('a'), b = unit('b'), party = [a, b], inv = ['w_ash_sword', 'w_ash_sword'];
    takeItem(inv, party, a, 'w_ash_sword');
    takeItem(inv, party, b, 'w_ash_sword');
    expect([a.equipment.weapon, b.equipment.weapon]).toEqual(['w_ash_sword', 'w_ash_sword']);
    expect(spareCount(inv, party, 'w_ash_sword')).toBe(0);
  });

  it('cleans duplicates left in an old save', () => {
    const party = [unit('a'), unit('b'), unit('c')];
    for (const u of party) u.equipment.weapon = 'w_ash_sword';
    dedupeEquipment(party, ['w_ash_sword']);
    expect(party.map((u) => u.equipment.weapon)).toEqual(['w_ash_sword', null, null]);
  });
});
