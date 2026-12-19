// 아이템 데이터 (pure) — 3슬롯/3희귀도, rollLoot은 seeded rng 사용

import { randInt } from '../core/rng.js';

function makeItem(id, name, slot, rarity, stats, desc) {
  return Object.freeze({ id, name, slot, rarity, stats: Object.freeze(stats), desc });
}

const WEAPON = 'weapon';
const ARMOR = 'armor';
const CHARM = 'charm';

export const ITEMS = Object.freeze([
  makeItem('w_ash_sword', '재의 검', WEAPON, 'common', { atk: 3 }, '잿빛 평원에서 주워든 검'),
  makeItem('w_broken_spear', '부러진 창', WEAPON, 'common', { atk: 2, mov: 1 }, '끝이 꺾였으나 여전히 날카로운 창'),
  makeItem('w_hunter_bow', '사냥꾼의 활', WEAPON, 'common', { atk: 2, mov: 1 }, '잿들판 사냥꾼의 오래된 활'),
  makeItem('w_thief_dagger', '도둑의 단검', WEAPON, 'common', { atk: 3, mov: 1 }, '보린이 싫어하는 도둑의 단검'),
  makeItem('w_ember_blade', '불씨의 검', WEAPON, 'rare', { atk: 5, mag: 1 }, '손바닥만 한 불씨가 깃든 검'),
  makeItem('w_oath_blade', '서약의 대검', WEAPON, 'rare', { atk: 6, def: 1 }, '서약을 맺은 자가 휘두르는 대검'),
  makeItem('w_flame_bow', '화염궁', WEAPON, 'rare', { atk: 4, mag: 3 }, '가시숲에서 도난당한 화염궁'),
  makeItem('w_lord_blade', '군주의 검', WEAPON, 'epic', { atk: 8, mag: 3 }, '잿빛 군주가 버린 검이라 전해진다'),

  makeItem('a_ash_leather', '재 가죽 갑옷', ARMOR, 'common', { def: 2 }, '잿내 나는 낡은 가죽 갑옷'),
  makeItem('a_wooden_shield', '나무 방패', ARMOR, 'common', { def: 2, res: 1 }, '피난민이 만든 투박한 방패'),
  makeItem('a_traveler_cloak', '여행자의 외투', ARMOR, 'common', { def: 1, mov: 1 }, '안개를 걷는 데 좋은 가벼운 외투'),
  makeItem('a_padded_jacket', '두터운 조끼', ARMOR, 'common', { def: 3, hp: 5 }, '겨울을 버틴 두꺼운 조끼'),
  makeItem('a_ember_mail', '불씨 소맷갑', ARMOR, 'rare', { def: 4, res: 2 }, '용광로 앞에서 다져진 소맷갑'),
  makeItem('a_oath_plate', '서약의 흉배', ARMOR, 'rare', { def: 5, res: 1 }, '서약자의 가슴에 닿던 흉배'),
  makeItem('a_warden_cloak', '감시자의 망토', ARMOR, 'rare', { def: 3, res: 4, hp: 10 }, '가라앉은 묘지를 지킨 감시자의 망토'),
  makeItem('a_lord_ward', '군주의 방벽', ARMOR, 'epic', { def: 7, res: 3 }, '왕좌의 방어를 닮은 방벽'),

  makeItem('c_ember_charm', '불씨의 목걸이', CHARM, 'common', { mag: 2 }, '손바닥만 한 불씨를 품은 목걸이'),
  makeItem('c_memory_shard', '기억의 조각', CHARM, 'common', { mag: 1, res: 1, hp: 5 }, '누군가 잃은 기억의 조각'),
  makeItem('c_ash_amulet', '재의 부적', CHARM, 'common', { def: 1, res: 1 }, '잿빛 안개에 단번에 녹는 부적'),
  makeItem('c_swift_feather', '속도의 깃', CHARM, 'common', { mov: 2 }, '가시숲 새의 빛나는 깃'),
  makeItem('c_flame_charm', '화염의 부적', CHARM, 'rare', { mag: 4 }, '불씨 요새에서 나온 부적'),
  makeItem('c_oath_ring', '서약의 반지', CHARM, 'rare', { mag: 3, res: 2 }, '서약을 증명하는 반지'),
  makeItem('c_warden_pendant', '감시자의 펜던트', CHARM, 'rare', { res: 5, mp: 3 }, '지하묘지 감시자의 유물'),
  makeItem('c_lord_shard', '군주의 유산', CHARM, 'epic', { mag: 5, res: 4, mp: 5, hp: 10 }, '하이른이 남긴 마지막 기억'),
]);

export function getItem(id) {
  return ITEMS.find((it) => it.id === id);
}

function rollRarity(r, zoneIndex, isBoss) {
  const zoneBonus = Math.max(0, zoneIndex || 0) * 0.06;
  const epic = 0.03 + (isBoss ? 0.12 : 0.02) + zoneBonus * (isBoss ? 1.5 : 0.3);
  const rare = 0.12 + (isBoss ? 0.18 : 0.05) + zoneBonus * (isBoss ? 1.0 : 0.4);
  const t = r();
  if (t < epic) return 'epic';
  if (t < epic + rare) return 'rare';
  return 'common';
}

export function rollLoot(rng, zoneIndex, isBoss) {
  const r = rng || Math.random;
  const count = isBoss ? randInt(r, 1, 2) : randInt(r, 0, 2);
  const used = new Set();
  const out = [];
  for (let i = 0; i < count; i++) {
    const rarity = rollRarity(r, zoneIndex, isBoss);
    let pool = ITEMS.filter((it) => it.rarity === rarity && !used.has(it.id));
    if (pool.length === 0) pool = ITEMS.filter((it) => !used.has(it.id));
    if (pool.length === 0) break;
    const item = pool[Math.floor(r() * pool.length)] ?? pool[0];
    used.add(item.id);
    out.push(item.id);
  }
  return out;
}

export default ITEMS;
