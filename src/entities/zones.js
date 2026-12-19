// 5권역 디오라마 데이터 (GAME_DATA.md §4 기준, 순수)

const NODES = Object.freeze(['battle', 'battle', 'boss']);

function makeZone(index, id, name, pool, boss) {
  return Object.freeze({ index, id, name, pool: Object.freeze(pool), boss, nodes: NODES });
}

export const ZONES = Object.freeze([
  makeZone(0, 'ashfield', '잿들판', ['goblin', 'goblin_archer', 'ash_wolf'], 'ogre'),
  makeZone(1, 'thornwood', '가시숲', ['goblin', 'goblin_archer', 'goblin_shaman', 'ash_wolf'], 'ogre'),
  makeZone(2, 'crypt', '가라앉은 지하묘지', ['orc', 'goblin_shaman', 'goblin_archer', 'necromancer'], 'ogre'),
  makeZone(3, 'fortress', '불씨 요새', ['orc', 'goblin_shaman', 'shield_guard', 'ash_priest'], 'ash_knight'),
  makeZone(4, 'throne', '잿빛 왕좌', ['orc', 'goblin_shaman', 'goblin_archer', 'shield_guard', 'ash_priest'], 'ash_lord'),
]);

export function getZone(index) {
  if (!Number.isInteger(index)) return ZONES[0];
  return ZONES[index % ZONES.length] ?? ZONES[0];
}

export default ZONES;
