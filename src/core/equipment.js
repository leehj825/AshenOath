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

// 가진 수만큼만 장착할 수 있다: holders 중 itemId를 끼고 있는 사람들
export function holdersOf(holders, itemId) {
  return holders.filter((u) => SLOTS.some((slot) => u.equipment?.[slot] === itemId));
}

export function spareCount(inventory, holders, itemId) {
  return inventory.filter((id) => id === itemId).length - holdersOf(holders, itemId).length;
}

// unit에게 장착. 남는 것이 없으면 from에게서 벗겨 옮긴다.
export function takeItem(inventory, holders, unit, itemId, from = null) {
  if (unit.equipment && Object.values(unit.equipment).includes(itemId)) return false;
  if (spareCount(inventory, holders, itemId) <= 0) {
    const owner = from ?? holdersOf(holders, itemId)[0];
    if (!owner) return false;
    unequip(owner, getItem(itemId).slot);
    applyEquipmentStats(owner);
  }
  equip(unit, itemId);
  applyEquipmentStats(unit);
  return true;
}

// 예전 저장의 중복 장착 정리: 가진 수를 넘겨 낀 사람은 벗긴다
export function dedupeEquipment(holders, inventory) {
  const used = new Map();
  for (const u of holders) {
    for (const slot of SLOTS) {
      const id = u.equipment?.[slot];
      if (!id) continue;
      const n = (used.get(id) ?? 0) + 1;
      if (n > inventory.filter((x) => x === id).length) u.equipment[slot] = null;
      else used.set(id, n);
    }
  }
  return holders;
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
