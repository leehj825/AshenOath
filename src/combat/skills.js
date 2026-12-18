// 순수 스킬 검증·타깃 계산: canUseSkill, getSkillTargets (three/DOM 없음)
import { getSkill } from '../entities/skills.js';
import { manhattan } from '../map/grid.js';

export function canUseSkill(unit, skillId) {
  if (!unit || !unit.alive || unit.acted) return false;
  if (!unit.skills || !unit.skills.includes(skillId)) return false;
  const skill = getSkill(skillId);
  if (!skill) return false;
  if (unit.mp < skill.mp) return false;
  if (unit.chant !== null) return false;
  return true;
}

export function getSkillTargets(state, unit, skillId) {
  if (!canUseSkill(unit, skillId)) return [];
  const skill = getSkill(skillId);
  const targets = [];
  for (const u of state.units) {
    if (!u.alive) continue;
    const dist = manhattan(unit.x, unit.y, u.x, u.y);
    if (dist < skill.rangeMin || dist > skill.rangeMax) continue;
    if (skill.kind === 'damage') {
      if (u.team === unit.team) continue;
      targets.push(u);
    } else if (skill.kind === 'heal') {
      if (u.team !== unit.team) continue;
      if (u.hp >= u.maxHp) continue;
      targets.push(u);
    }
  }
  return targets;
}

export default { canUseSkill, getSkillTargets };
