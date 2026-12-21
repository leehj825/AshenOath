// 보상 로직 (pure) — 권역/보스에 따라 희귀도별 아이템을 중복 없이 뽑는다

import { ITEMS } from '../entities/items.js';
import { lootBonus } from './traitEffects.js';

export function rollLoot(zoneIndex, isBoss, rng, count = 3, playerUnits = []) {
  const r = rng || Math.random;
  const bonus = playerUnits.some((u) => u && u.team === 'player' && u.alive !== false && lootBonus(u) > 0) ? 1 : 0;

  let rarity;
  if (isBoss || zoneIndex >= 4) rarity = 'epic';
  else if (zoneIndex >= 3) rarity = 'rare';
  else rarity = 'common';

  let pool = ITEMS.filter((it) => it.rarity === rarity);

  const out = [];
  for (let i = 0; i < count + bonus && pool.length > 0; i++) {
    const idx = Math.floor(r() * pool.length) % pool.length;
    out.push(pool[idx].id);
    pool = pool.filter((_, j) => j !== idx);
  }
  return out;
}

export default rollLoot;
