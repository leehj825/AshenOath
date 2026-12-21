// 순수 특성 효과: tough/mercy/plunder/terrain/chantRange 적용 로직 (three/DOM 없음)
import { CONFIG } from '../config.js';

export function onHit(unit) {
  if (unit.trait !== 'tough') return;
  const before = unit.toughStacks ?? 0;
  const next = Math.min(CONFIG.toughCap ?? 3, before + 1);
  unit.def += next - before;
  unit.toughStacks = next;
}

export function resetBattle(unit) {
  const stacks = unit.toughStacks ?? 0;
  unit.def -= stacks;
  unit.toughStacks = 0;
}

export function healBonus(unit, amount) {
  if (unit.trait === 'mercy') return Math.round(amount * (CONFIG.mercyMult ?? 1.3));
  return amount;
}

export function lootBonus(unit) {
  return unit.trait === 'plunder' ? 1 : 0;
}

export function ignoresTerrain(unit) {
  return unit.trait === 'terrain';
}

export function chantRangeBonus(unit) {
  return unit.trait === 'chantRange' ? 1 : 0;
}
