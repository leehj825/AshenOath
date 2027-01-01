// 순수 스킬 검증·타깃 계산: canUseSkill, getSkillTargets (three/DOM 없음)
import { getSkill } from '../entities/skills.js';
import { manhattan, terrainAt, getTile } from '../map/grid.js';
import { unitAt } from '../core/state.js';
import { grantExp } from '../core/growth.js';
import { healMult } from '../entities/scars.js';
import { healBonus, ignoresTerrain, chantRangeBonus } from '../core/traitEffects.js';
import { CONFIG } from '../config.js';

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
    const maxRange = skill.chant ? skill.rangeMax + chantRangeBonus(unit) : skill.rangeMax;
    if (dist < skill.rangeMin || dist > maxRange) continue;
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

function computeDamage(unit, target, skill, grid) {
  const t = terrainAt(grid, target.x, target.y);
  const def = skill.ignoreDef ? 0 : target.def;
  const tdef = skill.ignoreDef ? 0 : t.def;
  return skill.stat === 'atk'
    ? Math.max(1, unit.atk + skill.power - def - tdef)
    : Math.max(1, unit.mag + skill.power - target.res - t.res);
}

function pushTarget(state, caster, target, dist) {
  if (ignoresTerrain(target)) return 0;
  let dx = 0, dy = 0;
  if (target.x !== caster.x) dx = Math.sign(target.x - caster.x);
  else if (target.y !== caster.y) dy = Math.sign(target.y - caster.y);
  let px = target.x, py = target.y;
  let bonus = 0;
  let fell = false;
  for (let i = 0; i < dist; i++) {
    const nx = px + dx, ny = py + dy;
    const cur = getTile(state.grid, px, py);
    const next = getTile(state.grid, nx, ny);
    if (!next) break;
    if (next.blocked) {
      if (next.type === 'water') {
        bonus = CONFIG.hazard.water;
        state.log.push(target.name + ' 익사 위험');
      } else if (next.type === 'brazier') {
        bonus = CONFIG.hazard.brazier;
        state.log.push(target.name + ' 화로에 부딪힘');
      } else {
        bonus = CONFIG.hazard.bump;
      }
      break;
    }
    if (unitAt(state, nx, ny)) {
      bonus = CONFIG.hazard.bump;
      break;
    }
    if (cur && next.h > cur.h) {
      bonus = CONFIG.hazard.bump;
      break;
    }
    px = nx; py = ny;
    if (cur && next.h < cur.h && !fell) {
      bonus += CONFIG.hazard.fall;
      fell = true;
      state.log.push(target.name + ' 낙하');
    }
  }
  target.x = px; target.y = py;
  return bonus;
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
    state.log.push(unit.name + '가 ' + skill.name + ' 영창 시작');
    return { ok: true, chanting: true };
  }
  if (skill.kind === 'damage') {
    const damage = computeDamage(unit, target, skill, state.grid);
    target.hp = Math.max(0, target.hp - damage);
    if (target.hp === 0) {
      target.alive = false;
      target.chant = null;
    }
    if (skill.push && target.alive) {
      const bonus = pushTarget(state, unit, target, skill.push);
      if (bonus) {
        target.hp = Math.max(0, target.hp - bonus);
        if (target.hp === 0) {
          target.alive = false;
          target.chant = null;
        }
      }
    }
    const killed = !target.alive;
    state.log.push(unit.name + '가 ' + target.name + '에게 ' + skill.name + ' 사용, ' + damage + ' 피해');
    if (unit.team === 'player') {
      const gained = grantExp(unit, CONFIG.growth.perTurn + (killed ? CONFIG.growth.perKill : 0));
      if (gained > 0) state.log.push(unit.name + ' 레벨 업');
    }
    return { ok: true, chanting: false, damage };
  }
  const raw = Math.round((unit.mag + skill.power) * healMult(target));
  const amount = Math.min(target.maxHp - target.hp, healBonus(unit, raw));
  target.hp += amount;
  state.log.push(unit.name + '가 ' + target.name + '에게 ' + amount + ' 회복');
  if (unit.team === 'player') {
    const gained = grantExp(unit, CONFIG.growth.perTurn);
    if (gained > 0) state.log.push(unit.name + ' 레벨 업');
  }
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
    const tx = unit.chant.tx, ty = unit.chant.ty;
    const victims = state.units.filter((u) =>
      u.alive && u.team !== team && manhattan(tx, ty, u.x, u.y) <= (skill.radius ?? 0)
    );
    if (victims.length === 0) {
      events.push({ casterId: unit.id, targetId: null, skillId: unit.chant.skillId, damage: null, killed: false });
      state.log.push(unit.name + '의 ' + skill.name + ' 실패');
    } else {
      for (const target of victims) {
        const event = { casterId: unit.id, targetId: target.id, skillId: unit.chant.skillId, damage: null, killed: false };
        const damage = computeDamage(unit, target, skill, state.grid);
        target.hp = Math.max(0, target.hp - damage);
        target.lastHit = 'fire';
        event.damage = damage;
        if (target.hp === 0) {
          target.alive = false;
          target.chant = null;
          event.killed = true;
        } else if (target.chant !== null) {
          target.chant = null;
          state.log.push(target.name + ' 영창 인터럽트');
        }
        state.log.push(unit.name + '가 ' + target.name + '에게 ' + skill.name + ' 사용, ' + damage + ' 피해');
        events.push(event);
        if (unit.team === 'player') {
          const gained = grantExp(unit, CONFIG.growth.perTurn + (event.killed ? CONFIG.growth.perKill : 0));
          if (gained > 0) state.log.push(unit.name + ' 레벨 업');
        }
      }
    }
    unit.chant = null;
    unit.acted = true;
  }
  return events;
}

export function cancelChant(state, unit) {
  if (unit.chant === null) return false;
  unit.chant = null;
  state.log.push(unit.name + ' 영창 인터럽트');
  return true;
}

export default { canUseSkill, getSkillTargets, useSkill, resolveChants, cancelChant };
