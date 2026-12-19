// 장비 3슬롯(무기/갑옷/부적) 적용 — 순수 모듈
// applyEquipmentStats는 _base 스냅샷으로 멱등: 재호출 시 기준값+보너스 재계산

import { getItem } from '../entities/items.js';

export const SLOTS = ['weapon', 'armor', 'charm'];

export function itemBonus(unit) {
  const b = { atk: 0, def: 0, mag: 0, res: 0, mov: 0, maxHp: 0, maxMp: 0 };
  for (const slot of SLOTS) {
    const id = unit.equipment && unit.equipment[slot];
    if (!id) continue;
    const item = getItem(id);
    if (!item) continue;
    for (const [k, v] of Object.entries(item.stats)) {
      if (k === 'hp') b.maxHp += v;
      else if (k === 'mp') b.maxMp += v;
      else if (k in b) b[k] += v;
    }
  }
  return b;
}

export function equip(unit, itemId) {
  const item = getItem(itemId);
  if (!item) throw new Error('unknown item ' + itemId);
  if (!unit.equipment) unit.equipment = { weapon: null, armor: null, charm: null };
  unit.equipment[item.slot] = itemId;
  return unit;
}

export function unequip(unit, slot) {
  if (!unit.equipment) return;
  unit.equipment[slot] = null;
}

export function getTotalStats(unit) {
  const base = unit._base || unit;
  const b = itemBonus(unit);
  return {
    atk: base.atk + b.atk,
    def: base.def + b.def,
    mag: base.mag + b.mag,
    res: base.res + b.res,
    mov: base.mov + b.mov,
    maxHp: base.maxHp + b.maxHp,
    maxMp: base.maxMp + b.maxMp,
  };
}

export function applyEquipmentStats(unit) {
  if (!unit._base) {
    unit._base = {
      atk: unit.atk,
      def: unit.def,
      mag: unit.mag,
      res: unit.res,
      mov: unit.mov,
      maxHp: unit.maxHp,
      maxMp: unit.maxMp,
    };
  }
  const b = itemBonus(unit);
  const base = unit._base;
  unit.atk = base.atk + b.atk;
  unit.def = base.def + b.def;
  unit.mag = base.mag + b.mag;
  unit.res = base.res + b.res;
  unit.mov = base.mov + b.mov;
  unit.maxMp = base.maxMp + b.maxMp;
  const newMaxHp = base.maxHp + b.maxHp;
  if (newMaxHp > base.maxHp) unit.hp = Math.min(newMaxHp, unit.hp + (newMaxHp - base.maxHp));
  unit.maxHp = newMaxHp;
  return unit;
}

export default { equip, unequip, getTotalStats, applyEquipmentStats, itemBonus };
