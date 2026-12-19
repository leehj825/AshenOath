// 6인 클래스 전직 시스템 (GAME_DATA.md 기준, 순수 데이터+함수)
// 각 기본 클래스가 Lv5에서 2가지 분기로 전직 (총 12개 전직 클래스).

export const PROMOTE_LEVEL = 5;

function sk(id, name, kind, mp, rangeMin, rangeMax, power, chant) {
  return Object.freeze({ id, name, kind, mp, rangeMin, rangeMax, power, chant });
}

// 전직 전용 신규 스킬 (기존 heal 등 재사용분은 제외)
export const PROMO_SKILLS = Object.freeze({
  guardStrike: sk('guardStrike', '가드 스트라이크', 'damage', 0, 1, 1, 5, false),
  rageCleave: sk('rageCleave', '레이지 클리어', 'damage', 0, 1, 1, 7, false),
  bulwark: sk('bulwark', '방벽 치유', 'heal', 6, 1, 2, 6, false),
  runeBolt: sk('runeBolt', '룬 볼트', 'damage', 5, 2, 3, 6, false),
  preciseShot: sk('preciseShot', '정조준', 'damage', 0, 2, 4, 5, false),
  sharpShot: sk('sharpShot', '급살', 'damage', 0, 3, 5, 8, false),
  meteor: sk('meteor', '메테오', 'damage', 12, 1, 4, 10, true),
  darkBolt: sk('darkBolt', '다크 볼트', 'damage', 6, 1, 3, 7, false),
  holyStrike: sk('holyStrike', '성검격', 'damage', 0, 1, 1, 6, false),
  backstab: sk('backstab', '백스탭', 'damage', 0, 1, 1, 8, false),
  shadowStep: sk('shadowStep', '섀도 스텝', 'damage', 0, 1, 1, 6, false),
});

// 기본 클래스 -> 2개 전직 분기 (delta: 스탯 보정, skill: 신규 스킬 id)
export const PROMOTIONS = Object.freeze({
  warrior: [
    Object.freeze({ id: 'knight', name: '기사', branch: 'defense', delta: { def: 3, res: 2 }, skill: 'guardStrike' }),
    Object.freeze({ id: 'berserker', name: '광전사', branch: 'attack', delta: { atk: 5, mov: 1 }, skill: 'rageCleave' }),
  ],
  dwarf: [
    Object.freeze({ id: 'ironwall', name: '아이언월', branch: 'defense', delta: { maxHp: 8, def: 4, res: 3 }, skill: 'bulwark' }),
    Object.freeze({ id: 'runesmith', name: '룬스미스', branch: 'magic', delta: { mag: 4, maxMp: 10 }, skill: 'runeBolt' }),
  ],
  archer: [
    Object.freeze({ id: 'ranger', name: '레인저', branch: 'range', delta: { mov: 1, rangeMax: 1 }, skill: 'preciseShot' }),
    Object.freeze({ id: 'sniper', name: '스나이퍼', branch: 'attack', delta: { atk: 4, rangeMax: 1 }, skill: 'sharpShot' }),
  ],
  mage: [
    Object.freeze({ id: 'archmage', name: '아크매지', branch: 'magic', delta: { mag: 5, maxMp: 8 }, skill: 'meteor' }),
    Object.freeze({ id: 'warlock', name: '워록', branch: 'attack', delta: { mag: 3, atk: 3, maxMp: 8 }, skill: 'darkBolt' }),
  ],
  cleric: [
    Object.freeze({ id: 'priest', name: '사제', branch: 'heal', delta: { mag: 3, res: 2, maxMp: 6 }, skill: 'heal' }),
    Object.freeze({ id: 'templar', name: '템플러', branch: 'defense', delta: { atk: 3, def: 4, res: 2 }, skill: 'holyStrike' }),
  ],
  rogue: [
    Object.freeze({ id: 'assassin', name: '암살자', branch: 'attack', delta: { atk: 4, mov: 1 }, skill: 'backstab' }),
    Object.freeze({ id: 'shadowblade', name: '섀도블레이드', branch: 'attack', delta: { atk: 3, mov: 2 }, skill: 'shadowStep' }),
  ],
});

// 전직 조건: Lv 도달, 해당 분기 존재, 아직 전직 안 함
export function canPromote(unit) {
  if (!unit || unit.promoted) return false;
  if ((unit.level ?? 1) < PROMOTE_LEVEL) return false;
  return PROMOTIONS[unit.classId] !== undefined;
}

// classId 교체 + 스탯 보정 + 신규 스킬 추가. 성공 true / 실패 false
export function promote(unit, branchId) {
  if (!canPromote(unit)) return false;
  const branch = PROMOTIONS[unit.classId].find((b) => b.id === branchId);
  if (!branch) return false;
  for (const [k, v] of Object.entries(branch.delta)) {
    unit[k] = unit[k] + v;
    if (k === 'maxHp') unit.hp += v;
    if (k === 'maxMp') unit.mp += v;
  }
  if (!unit.skills.includes(branch.skill)) unit.skills.push(branch.skill);
  unit.classId = branch.id;
  unit.branch = branchId;
  unit.promoted = true;
  return true;
}

export default { PROMOTIONS, PROMO_SKILLS, PROMOTE_LEVEL, canPromote, promote };
