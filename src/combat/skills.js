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

export function useSkill(state, unit, skillId, tx, ty) {
  if (!canUseSkill(unit, skillId)) return { ok: false, reason: 'cannot use' };
  const skill = getSkill(skillId);
  const target = getSkillTargets(state, unit, skillId).find((u) => u.x === tx && u.y === ty);
  if (!target) return { ok: false, reason: 'invalid target' };
  unit.mp -= skill.mp;
  unit.acted = true;
  if (skill.chant) {
    unit.chant = { skillId, tx, ty };
    state.log.push(unit.name + ' begins chanting ' + skill.name);
    return { ok: true, chanting: true };
  }
  const amount = Math.min(target.maxHp - target.hp, unit.mag + skill.power);
  target.hp += amount;
  state.log.push(unit.name + ' heals ' + target.name + ' for ' + amount);
  return { ok: true, chanting: false, amount };
}

export default { canUseSkill, getSkillTargets, useSkill };
