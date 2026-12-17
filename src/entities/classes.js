// 6인 클래스 & 적 유닛 스탯/스킬 데이터 (GAME_DATA.md 기준)

function makeClass(id, name, team, maxHp, maxMp, atk, def, mag, res, mov, jump, rangeMin, rangeMax, zoc) {
  return Object.freeze({ id, name, team, maxHp, maxMp, atk, def, mag, res, mov, jump, rangeMin, rangeMax, zoc });
}

export const CLASSES = Object.freeze({
  warrior: makeClass('warrior', '전사', 'player', 40, 0, 10, 8, 0, 3, 4, 1, 1, 1, true),
  dwarf: makeClass('dwarf', '드워프', 'player', 46, 0, 9, 10, 0, 4, 3, 1, 1, 1, true),
  archer: makeClass('archer', '궁수', 'player', 28, 0, 9, 4, 0, 4, 5, 2, 2, 4, false),
  mage: makeClass('mage', '마법사', 'player', 22, 20, 3, 3, 11, 7, 4, 1, 1, 1, false),
  cleric: makeClass('cleric', '성직자', 'player', 26, 16, 3, 5, 8, 8, 4, 1, 1, 1, false),
  rogue: makeClass('rogue', '도적', 'player', 27, 0, 8, 5, 0, 3, 5, 2, 1, 1, false),
  goblin: makeClass('goblin', '고블린', 'enemy', 20, 0, 7, 2, 0, 1, 4, 1, 1, 1, false),
  orc: makeClass('orc', '오크', 'enemy', 38, 0, 11, 6, 0, 2, 3, 1, 1, 1, true),
  goblin_archer: makeClass('goblin_archer', '고블린 궁수', 'enemy', 16, 0, 6, 1, 0, 1, 4, 1, 2, 3, false),
});

export function getClass(id) {
  return CLASSES[id];
}

export default CLASSES;
