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
  shieldBash: makeSkill('shieldBash', '방패 강타', 'damage', 0, 1, 1, 3, false, 1, '방패로 적을 밀쳐낸다 (밀치기)', 'atk', 2, { push: 1 }),
  rally: makeSkill('rally', '격려', 'heal', 0, 1, 3, 5, false, 6, '동료의 체력을 회복한다', 'mag', 2),
  piercingShot: makeSkill('piercingShot', '관통 화살', 'damage', 0, 2, 4, 4, false, 1, '방어에 강하게 관통한다 (밀치기)', 'atk', 2, { ignoreDef: true, push: 1 }),
  rainArrow: makeSkill('rainArrow', '화살비', 'damage', 0, 2, 5, 6, false, 6, '먼 적에게 강력한 한 방', 'atk', 3),
  frostShot: makeSkill('frostShot', '서리 탄', 'damage', 6, 2, 3, 5, true, 3, '영창 후 서리로 적을 얼린다'),
  inferno: makeSkill('inferno', '연화', 'damage', 12, 1, 4, 10, true, 6, '영창 후 화염으로 지역을 태운다', 'mag', 0, { radius: 1 }),
  blessing: makeSkill('blessing', '축복', 'heal', 4, 1, 2, 6, false, 3, '동료에게 축복을 내려 회복한다'),
  greatHeal: makeSkill('greatHeal', '대치유', 'heal', 10, 1, 3, 14, false, 6, '강력하게 동료의 체력을 회복한다'),
  daggerThrow: makeSkill('daggerThrow', '단검 투척', 'damage', 0, 1, 2, 5, false, 1, '단검을 던져 적을 다치게 한다', 'atk', 1),
  assassinate: makeSkill('assassinate', '암살', 'damage', 0, 1, 1, 8, false, 6, '치명적인 암살 일격', 'atk', 3),
  guardStrike: makeSkill('guardStrike', '가드 스트라이크', 'damage', 0, 1, 1, 5, false, 1, '가드하여 적에게 타격을 준다', 'atk', 2),
  rageCleave: makeSkill('rageCleave', '레이지 클리어', 'damage', 0, 1, 1, 7, false, 1, '분노한 일격으로 적을 베어낸다 (밀치기)', 'atk', 2, { push: 1 }),
  bulwark: makeSkill('bulwark', '방벽 치유', 'heal', 6, 1, 2, 6, false, 1, '방벽처럼 동료의 체력을 회복한다', 'mag', 0),
  runeBolt: makeSkill('runeBolt', '룬 볼트', 'damage', 5, 2, 3, 6, false, 1, '룬의 힘으로 탄을 쏜다', 'mag', 0),
  preciseShot: makeSkill('preciseShot', '정조준', 'damage', 0, 2, 4, 5, false, 1, '정확히 조준해 적을 뚫는다', 'atk', 2),
  sharpShot: makeSkill('sharpShot', '급살', 'damage', 0, 3, 5, 8, false, 1, '먼 거리에서 급살을 날린다', 'atk', 2),
  meteor: makeSkill('meteor', '메테오', 'damage', 12, 1, 4, 10, true, 1, '천공에서 유성 소환으로 지역을 초토화한다', 'mag', 0, { radius: 1 }),
  darkBolt: makeSkill('darkBolt', '다크 볼트', 'damage', 6, 1, 3, 7, false, 1, '어둠의 에너지로 적을 타격한다', 'mag', 0),
  holyStrike: makeSkill('holyStrike', '성검격', 'damage', 0, 1, 1, 6, false, 1, '성스러운 검으로 적을 베어낸다', 'atk', 2),
  backstab: makeSkill('backstab', '백스탭', 'damage', 0, 1, 1, 8, false, 1, '치명적인 등 뒤 일격', 'atk', 2),
  shadowStep: makeSkill('shadowStep', '섀도 스텝', 'damage', 0, 1, 1, 6, false, 1, '그림자를 밟아 접근하며 타격한다', 'atk', 2),
  emberThrow: makeSkill('emberThrow', '불씨 던지기', 'damage', 0, 1, 2, 4, false, 1, '불씨를 던져 적을 태운다', 'atk', 3),
  firstAid: makeSkill('firstAid', '응급 처치', 'heal', 0, 1, 1, 6, false, 1, '즉각적으로 동료를 회복시킨다', 'mag', 3),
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
