// 스킬 데이터 (GAME_DATA.md 스킬 기준)

function makeSkill(id, name, kind, mp, rangeMin, rangeMax, power, chant, level, description, stat = 'mag', cd = 0, extra = {}) {
  return Object.freeze({ id, name, kind, mp, rangeMin, rangeMax, power, chant, level, description, stat, cd, ...extra });
}

export const SKILLS = Object.freeze({
  fireball: makeSkill('fireball', '화염구', 'damage', 8, 2, 4, 6, true, 1, '적에게 화염 피해를 준다', 'mag', 0, { radius: 1 }),
  quickBolt: makeSkill('quickBolt', '급작 탄', 'damage', 4, 1, 2, 5, false, 1, '즉시 발동하는 탄'),
  heal: makeSkill('heal', '치유', 'heal', 6, 1, 3, 8, false, 1, '동료의 체력을 회복한다'),
  powerStrike: makeSkill('powerStrike', '강타', 'damage', 0, 1, 1, 4, false, 1, '한 번의 강력한 타격', 'atk', 2),
  crushBlow: makeSkill('crushBlow', '압도', 'damage', 0, 1, 1, 7, false, 6, '방어를 뚫는 일격', 'atk', 3),
  shieldBash: makeSkill('shieldBash', '방패 강타', 'damage', 0, 1, 1, 3, false, 1, '방패로 적을 밀쳐낸다', 'atk', 2, { push: 1 }),
  rally: makeSkill('rally', '격려', 'heal', 0, 1, 3, 5, false, 6, '동료의 체력을 회복한다', 'mag', 2),
  piercingShot: makeSkill('piercingShot', '관통 화살', 'damage', 0, 2, 4, 4, false, 1, '방어에 강하게 관통한다', 'atk', 2, { ignoreDef: true }),
  rainArrow: makeSkill('rainArrow', '화살비', 'damage', 0, 2, 5, 6, false, 6, '먼 적에게 강력한 한 방', 'atk', 3),
  frostShot: makeSkill('frostShot', '서리 탄', 'damage', 6, 2, 3, 5, true, 3, '영창 후 서리로 적을 얼린다'),
  inferno: makeSkill('inferno', '연화', 'damage', 12, 1, 4, 10, true, 6, '영창 후 화염으로 지역을 태운다', 'mag', 0, { radius: 1 }),
  blessing: makeSkill('blessing', '축복', 'heal', 4, 1, 2, 6, false, 3, '동료에게 축복을 내려 회복한다'),
  greatHeal: makeSkill('greatHeal', '대치유', 'heal', 10, 1, 3, 14, false, 6, '강력하게 동료의 체력을 회복한다'),
  daggerThrow: makeSkill('daggerThrow', '단검 투척', 'damage', 0, 1, 2, 5, false, 1, '단검을 던져 적을 다치게 한다', 'atk', 1),
  assassinate: makeSkill('assassinate', '암살', 'damage', 0, 1, 1, 8, false, 6, '치명적인 암살 일격', 'atk', 3),
});

export function getSkill(id) {
  return SKILLS[id];
}

export function getUnlockedSkills(unit) {
  const level = unit.level ?? 1;
  return (unit.skills ?? []).filter((id) => {
    const skill = SKILLS[id];
    if (!skill) return false;
    return skill.level == null ? true : level >= skill.level;
  });
}

export default SKILLS;
