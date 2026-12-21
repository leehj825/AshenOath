// 6인 클래스 & 적 유닛 스탯/스킬 데이터 (GAME_DATA.md 기준)

function makeClass(id, name, team, maxHp, maxMp, atk, def, mag, res, mov, jump, rangeMin, rangeMax, zoc, skills) {
  return Object.freeze({ id, name, team, maxHp, maxMp, atk, def, mag, res, mov, jump, rangeMin, rangeMax, zoc, skills: Object.freeze(skills) });
}

export const CLASSES = Object.freeze({
  warrior: makeClass('warrior', '전사', 'player', 40, 0, 10, 8, 0, 3, 4, 1, 1, 1, true, ['powerStrike', 'crushBlow']),
  dwarf: makeClass('dwarf', '드워프', 'player', 46, 0, 9, 10, 0, 4, 3, 1, 1, 1, true, ['shieldBash', 'rally']),
  archer: makeClass('archer', '궁수', 'player', 28, 0, 9, 4, 0, 4, 5, 2, 2, 4, false, ['piercingShot', 'rainArrow']),
  mage: makeClass('mage', '마법사', 'player', 22, 20, 3, 3, 11, 7, 4, 1, 1, 1, false, ['fireball', 'frostShot', 'inferno']),
  cleric: makeClass('cleric', '성직자', 'player', 26, 16, 3, 5, 8, 8, 4, 1, 1, 1, false, ['heal', 'blessing', 'greatHeal']),
  rogue: makeClass('rogue', '도적', 'player', 27, 0, 8, 5, 0, 3, 5, 2, 1, 1, false, ['daggerThrow', 'assassinate']),
  refugee: makeClass('refugee', '피난민', 'player', 20, 0, 0, 2, 0, 0, 3, 1, 1, 1, false, []),
  goblin: makeClass('goblin', '고블린', 'enemy', 20, 0, 7, 2, 0, 1, 4, 1, 1, 1, false, []),
  orc: makeClass('orc', '오크', 'enemy', 38, 0, 11, 6, 0, 2, 3, 1, 1, 1, true, []),
  goblin_archer: makeClass('goblin_archer', '고블린 궁수', 'enemy', 16, 0, 6, 1, 0, 1, 4, 1, 2, 3, false, []),
  goblin_shaman: makeClass('goblin_shaman', '고블린 주술사', 'enemy', 18, 16, 3, 2, 9, 5, 3, 1, 1, 1, false, ['fireball']),
  ogre: makeClass('ogre', '오우거', 'enemy', 80, 0, 11, 6, 0, 3, 3, 1, 1, 1, true, []),
  ash_knight: makeClass('ash_knight', '잿빛 기사', 'enemy', 110, 0, 12, 9, 0, 6, 3, 1, 1, 1, true, []),
  ash_lord: makeClass('ash_lord', '잿빛 군주', 'enemy', 140, 30, 12, 8, 9, 10, 3, 1, 1, 1, true, ['fireball']),
  ash_wolf: makeClass('ash_wolf', '잿빛 늑대', 'enemy', 18, 0, 8, 3, 0, 1, 6, 1, 1, 1, false, []),
  shield_guard: makeClass('shield_guard', '방패수', 'enemy', 50, 0, 10, 14, 0, 3, 2, 1, 1, 1, true, []),
  necromancer: makeClass('necromancer', '네크로맨서', 'enemy', 16, 16, 3, 2, 9, 5, 3, 1, 1, 1, false, ['fireball']),
  skeleton: makeClass('skeleton', '해골', 'enemy', 14, 0, 6, 3, 0, 1, 4, 1, 1, 1, false, []),
  ash_priest: makeClass('ash_priest', '잿빛 사제', 'enemy', 30, 16, 3, 6, 7, 8, 3, 1, 1, 1, false, []),
  fallen_seren: makeClass('fallen_seren', '타락한 세렌', 'enemy', 70, 24, 6, 6, 10, 9, 4, 1, 1, 3, false, ['heal', 'darkBolt']),
});

export function getClass(id) {
  return CLASSES[id];
}

export default CLASSES;
