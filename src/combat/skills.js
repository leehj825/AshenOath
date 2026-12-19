// 순수 스킬 검증·타깃 계산: canUseSkill, getSkillTargets (three/DOM 없음)
import { getSkill } from '../entities/skills.js';
import { manhattan, terrainAt } from '../map/grid.js';
import { unitAt } from '../core/state.js';

export function canUseSkill(unit, skillId) {
  if (!unit || !unit.alive || unit.acted) return false;
  if (!unit.skills || !unit.skills.includes(skillId)) return false;
  const skill = getSkill(skillId);
  if (!skill) return false;
  if (unit.mp < skill.mp) return false;
  if (unit.chant !== null) return false;
  if (unit.cooldowns && unit.cooldowns[skillId] > 0) return false;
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
  if (!unit.cooldowns) unit.cooldowns = {};
  unit.cooldowns[skillId] = skill.cd;
  if (skill.chant) {
    unit.chant = { skillId, tx, ty };
    state.log.push(unit.name + ' begins chanting ' + skill.name);
    return { ok: true, chanting: true };
  }
  if (skill.kind === 'damage') {
    const t = terrainAt(state.grid, target.x, target.y);
    const damage = skill.stat === 'atk'
      ? Math.max(1, unit.atk + skill.power - target.def - t.def)
      : Math.max(1, unit.mag + skill.power - target.res - t.res);
    target.hp = Math.max(0, target.hp - damage);
    if (target.hp === 0) target.alive = false;
    state.log.push(unit.name + ' casts ' + skill.name + ' on ' + target.name + ' for ' + damage);
    return { ok: true, chanting: false, damage };
  }
  const amount = Math.min(target.maxHp - target.hp, unit.mag + skill.power);
  target.hp += amount;
  state.log.push(unit.name + ' heals ' + target.name + ' for ' + amount);
  return { ok: true, chanting: false, amount };
}

export function resolveChants(state, team) {
  const events = [];
  for (const unit of state.units) {
    if (unit.team !== team || unit.chant === null) continue;
    if (!unit.alive) {
      unit.chant = null;
      continue;
    }
    const skill = getSkill(unit.chant.skillId);
    const target = unitAt(state, unit.chant.tx, unit.chant.ty);
    const event = { casterId: unit.id, targetId: null, skillId: unit.chant.skillId, damage: null, killed: false };
    if (target && target.team !== unit.team) {
      const t = terrainAt(state.grid, target.x, target.y);
      const damage = skill.stat === 'atk'
        ? Math.max(1, unit.atk + skill.power - target.def - t.def)
        : Math.max(1, unit.mag + skill.power - target.res - t.res);
      target.hp = Math.max(0, target.hp - damage);
      event.damage = damage;
      event.targetId = target.id;
      if (target.hp === 0) {
        target.alive = false;
        target.chant = null;
        event.killed = true;
      } else if (target.chant !== null) {
        target.chant = null;
        state.log.push(target.name + ' chant interrupted');
      }
      state.log.push(unit.name + ' casts ' + skill.name + ' on ' + target.name + ' for ' + damage);
    } else {
      state.log.push(unit.name + "'s " + skill.name + ' fizzles');
    }
    unit.chant = null;
    unit.acted = true;
    events.push(event);
  }
  return events;
}

export function cancelChant(state, unit) {
  if (unit.chant === null) return false;
  unit.chant = null;
  state.log.push(unit.name + ' chant interrupted');
  return true;
}

export default { canUseSkill, getSkillTargets, useSkill, resolveChants, cancelChant };
