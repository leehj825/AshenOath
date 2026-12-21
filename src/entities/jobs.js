// 직업 데이터: 기본 6 / 스토리 2 / 합성 5 (CHARACTER_PLAN.md §직업 기준, 순수)

const NONE = Object.freeze({});

function makeJob(id, name, classId, tier, { delta = NONE, skill = null, recipe = null, ownerFlag = null } = {}) {
  return Object.freeze({ id, name, classId, tier, delta: Object.freeze(delta), skill, recipe: recipe ? Object.freeze(recipe) : null, ownerFlag });
}

export const JOBS = Object.freeze({
  // 기본 직업 (delta 없음, 스킬 없음)
  warrior: makeJob('warrior', '전사', 'warrior', 'base'),
  guardian: makeJob('guardian', '수호자', 'dwarf', 'base'),
  archer: makeJob('archer', '궁수', 'archer', 'base'),
  mage: makeJob('mage', '마법사', 'mage', 'base'),
  cleric: makeJob('cleric', '성직자', 'cleric', 'base'),
  rogue: makeJob('rogue', '도적', 'rogue', 'base'),

  // 스토리 직업 (소유자 플래그 필요)
  oathguard: makeJob('oathguard', '맹세의 수호자', 'dwarf', 'story', {
    delta: { def: 3, res: 2, maxHp: 6 },
    skill: 'guardStrike',
    ownerFlag: 'oathguard_owner',
  }),
  ashpriest: makeJob('ashpriest', '재의 사제', 'cleric', 'story', {
    delta: { mag: 3, res: 2, maxMp: 6 },
    skill: 'darkBolt',
    ownerFlag: 'ashpriest_owner',
  }),

  // 합성 직업 (레시피 = 기본 직업 2개)
  swordmage: makeJob('swordmage', '마검사', 'warrior', 'hybrid', {
    delta: { mag: 4, maxMp: 8 },
    skill: 'runeBolt',
    recipe: ['warrior', 'mage'],
  }),
  poisonhealer: makeJob('poisonhealer', '독 치유사', 'cleric', 'hybrid', {
    delta: { atk: 3, mov: 1 },
    skill: 'darkBolt',
    recipe: ['cleric', 'rogue'],
  }),
  shadowarcher: makeJob('shadowarcher', '그림자 사수', 'archer', 'hybrid', {
    delta: { atk: 4, mov: 1 },
    skill: 'sharpShot',
    recipe: ['archer', 'rogue'],
  }),
  paladin: makeJob('paladin', '성기사', 'dwarf', 'hybrid', {
    delta: { def: 3, res: 3, maxHp: 6 },
    skill: 'holyStrike',
    recipe: ['guardian', 'cleric'],
  }),
  spellsniper: makeJob('spellsniper', '주문 저격수', 'mage', 'hybrid', {
    delta: { mag: 3, rangeMax: 1 },
    skill: 'meteor',
    recipe: ['mage', 'archer'],
  }),
});

export const JOB_LEVELS = Object.freeze([3, 5, 8]);

export function getJob(id) {
  return JOBS[id];
}

export default JOBS;
