// 스킬 데이터 (GAME_DATA.md 스킬 기준)

function makeSkill(id, name, kind, mp, rangeMin, rangeMax, power, chant) {
  return Object.freeze({ id, name, kind, mp, rangeMin, rangeMax, power, chant });
}

export const SKILLS = Object.freeze({
  fireball: makeSkill('fireball', '화염구', 'damage', 8, 2, 4, 6, true),
  quickBolt: makeSkill('quickBolt', '급작 탄', 'damage', 4, 1, 2, 5, false),
  heal: makeSkill('heal', '치유', 'heal', 6, 1, 3, 8, false),
});

export function getSkill(id) {
  return SKILLS[id];
}

export default SKILLS;
