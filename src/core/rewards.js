// 보상 로직 (pure) — 권역/보스에 따라 희귀도별 아이템을 중복 없이 뽑는다

import { ITEMS } from '../entities/items.js';

export function rollLoot(zoneIndex, isBoss, rng, count = 3) {
  const r = rng || Math.random;

  let rarity;
  if (isBoss || zoneIndex >= 4) rarity = 'epic';
  else if (zoneIndex >= 3) rarity = 'rare';
  else rarity = 'common';

  let pool = ITEMS.filter((it) => it.rarity === rarity);

  const out = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(r() * pool.length) % pool.length;
    out.push(pool[idx].id);
    pool = pool.filter((_, j) => j !== idx);
  }
  return out;
}

export default rollLoot;
