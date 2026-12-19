// 스킬 데이터 (GAME_DATA.md 스킬 기준)

function makeSkill(id, name, kind, mp, rangeMin, rangeMax, power, chant, level, description) {
  return Object.freeze({ id, name, kind, mp, rangeMin, rangeMax, power, chant, level, description });
}

export const SKILLS = Object.freeze({
  fireball: makeSkill('fireball', '화염구', 'damage', 8, 2, 4, 6, true, 1, '적에게 화염 피해를 준다'),
  quickBolt: makeSkill('quickBolt', '급작 탄', 'damage', 4, 1, 2, 5, false, 1, '즉시 발동하는 탄'),
  heal: makeSkill('heal', '치유', 'heal', 6, 1, 3, 8, false, 1, '동료의 체력을 회복한다'),
  powerStrike: makeSkill('powerStrike', '강타', 'damage', 0, 1, 1, 4, false, 3, '한 번의 강력한 타격'),
  crushBlow: makeSkill('crushBlow', '압도', 'damage', 0, 1, 1, 7, false, 6, '방어를 뚫는 일격'),
  shieldBash: makeSkill('shieldBash', '방패 강타', 'damage', 0, 1, 1, 3, false, 3, '방패로 적을 밀쳐낸다'),
  rally: makeSkill('rally', '격려', 'heal', 0, 1, 3, 5, false, 6, '동료의 체력을 회복한다'),
  piercingShot: makeSkill('piercingShot', '관통 화살', 'damage', 0, 2, 4, 4, false, 3, '방어에 강하게 관통한다'),
  rainArrow: makeSkill('rainArrow', '화살비', 'damage', 0, 2, 5, 6, false, 6, '먼 적에게 강력한 한 방'),
});

export function getSkill(id) {
  return SKILLS[id];
}

export default SKILLS;
