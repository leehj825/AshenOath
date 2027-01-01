// 이동 범위 계산 및 유닛 이동 실행 (three/DOM 없음)
import { reachable, standableTiles, pathTo } from '../map/pathfinding.js';
import { unitAt } from '../core/state.js';
import { getTile, manhattan, terrainAt } from '../map/grid.js';
import { cancelChant } from './skills.js';
import { CONFIG } from '../config.js';
import { grantExp } from '../core/growth.js';
import { getBondBonus } from '../core/bond.js';
import { oathMult } from '../entities/oaths.js';
import { onHit } from '../core/traitEffects.js';

const FACING_VECTORS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function dirToFacing(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 1 : 3;
  return dy > 0 ? 2 : 0;
}

function facingToward(fromX, fromY, toX, toY) {
  return dirToFacing(toX - fromX, toY - fromY);
}

function turnToward(unit, target) {
  unit.facing = facingToward(unit.x, unit.y, target.x, target.y);
}

function facingMultiplier(attacker, target) {
  if (target.facing === undefined) return 1;
  const dir = FACING_VECTORS[target.facing];
  const dot = dir[0] * (attacker.x - target.x) + dir[1] * (attacker.y - target.y);
  if (dot > 0) return 1;
  if (dot < 0) return CONFIG.facing.rear;
  return CONFIG.facing.side;
}

function reachOf(state, unit) {
  const aliveUnitsList = state.units.filter((u) => u.alive && u !== unit);
  return reachable(state.grid, unit, unit.mov, unit.jump, {
    units: aliveUnitsList,
    team: unit.team,
  });
}

export function getMoveTiles(state, unit) {
  if (unit.moved || !unit.alive) return [];
  const reach = reachOf(state, unit);
  const aliveUnitsList = state.units.filter((u) => u.alive && u !== unit);
  const tiles = standableTiles(reach, aliveUnitsList);
  return tiles.filter((t) => !(t.x === unit.x && t.y === unit.y));
}

export function moveUnit(state, unit, x, y) {
  if (!unit.alive) return { ok: false, reason: 'dead' };
  if (unit.moved) return { ok: false, reason: 'already moved' };
  const reach = reachOf(state, unit);
  const path = pathTo(reach, x, y);
  if (path.length === 0) return { ok: false, reason: 'unreachable' };
  const fromX = unit.x;
  const fromY = unit.y;
  unit.x = x;
  unit.y = y;
  unit.moved = true;
  if (path.length >= 2) {
    const prev = path[path.length - 2];
    const last = path[path.length - 1];
    unit.facing = dirToFacing(last.x - prev.x, last.y - prev.y);
  } else {
    unit.facing = dirToFacing(x - fromX, y - fromY);
  }
  return { ok: true, path };
}

export function comboMult(state, attacker, target) {
  let mult = 1;
  if (manhattan(attacker.x, attacker.y, target.x, target.y) === 1) {
    const ally = unitAt(state, 2 * target.x - attacker.x, 2 * target.y - attacker.y);
    if (ally && ally.team === attacker.team && ally !== attacker) mult *= CONFIG.combo.flank;
  }
  if (target.chant) mult *= CONFIG.combo.chant;
  return mult;
}

function baseDamage(state, attacker, target, combo) {
  const atkTile = getTile(state.grid, attacker.x, attacker.y);
  const defTile = getTile(state.grid, target.x, target.y);
  const ah = atkTile ? atkTile.h : 0;
  const dh = defTile ? defTile.h : 0;
  const { up, down, min } = CONFIG.heightAdv;
  const mult = ah - dh >= min ? up : dh - ah >= min ? down : 1;
  const defBase = target.def + terrainAt(state.grid, target.x, target.y).def;
  const atk = attacker.atk;
  const def = defBase;
  const bonds = state.bonds;
  if (bonds) {
    if (attacker.team === 'player') {
      const allies = state.units.filter((u) => u.alive && u.team === attacker.team);
      const bonus = getBondBonus(bonds, attacker, allies);
      const withAtk = atk + bonus.atk;
      return Math.max(1, Math.round((withAtk - def) * mult * facingMultiplier(attacker, target) * combo));
    }
    if (target.team === 'player') {
      const allies = state.units.filter((u) => u.alive && u.team === target.team);
      const bonus = getBondBonus(bonds, target, allies);
      return Math.max(1, Math.round((atk - (def + bonus.def)) * mult * facingMultiplier(attacker, target) * combo));
    }
  }
  return Math.max(1, Math.round((atk - def) * mult * facingMultiplier(attacker, target) * combo));
}

export function calcDamage(state, attacker, target) { return Math.max(1, Math.round(baseDamage(state, attacker, target, comboMult(state, attacker, target)) * oathMult(state, attacker, target))); }

export function previewAttack(state, attacker, target) {
  const damage = calcDamage(state, attacker, target);
  const killed = target.hp - damage <= 0;
  let counterDamage = 0;
  if (!killed && target.chant === null) {
    const dist = manhattan(attacker.x, attacker.y, target.x, target.y);
    if (dist <= CONFIG.counter.range && dist >= target.rangeMin && dist <= target.rangeMax) {
      counterDamage = Math.max(1, Math.round(calcDamage(state, target, attacker) * CONFIG.counter.damageMult));
    }
  }
  return { damage, counterDamage, killed };
}

export function getAttackTargets(state, unit) {
  if (unit.acted || !unit.alive) return [];
  return state.units.filter(
    (t) =>
      t.alive &&
      t.team !== unit.team &&
      manhattan(unit.x, unit.y, t.x, t.y) >= unit.rangeMin &&
      manhattan(unit.x, unit.y, t.x, t.y) <= unit.rangeMax,
  );
}

export function attackUnit(state, attacker, target) {
  if (!attacker.alive) return { ok: false, reason: 'dead' };
  if (attacker.acted) return { ok: false, reason: 'already acted' };
  if (!getAttackTargets(state, attacker).includes(target)) {
    return { ok: false, reason: 'out of range' };
  }
  const targetWasChanting = target.chant !== null;
  turnToward(attacker, target);
  const damage = calcDamage(state, attacker, target);
  target.hp = Math.max(0, target.hp - damage);
  target.lastHit = 'blade';
  let killed = false;
  let chantCancelled = false;
  if (target.hp <= 0) {
    target.alive = false;
    killed = true;
  }
  if (killed) {
    target.chant = null;
  } else {
    turnToward(target, attacker);
    if (target.hp > 0) onHit(target);
    if (damage >= 1 && target.chant !== null) {
      const cancelledSkillId = target.chant.skillId;
      cancelChant(state, target);
      state.lastChantCancel = { unitId: target.id, unitName: target.name, skillId: cancelledSkillId, reason: 'hit', byId: attacker.id, byName: attacker.name };
      chantCancelled = true;
    }
  }
  attacker.acted = true;
  state.log.push(`${attacker.name}가 ${target.name}에게 ${damage} 피해`);
  if (attacker.team === 'player') {
    const gained = grantExp(attacker, CONFIG.growth.perTurn + (killed ? CONFIG.growth.perKill : 0));
    if (gained > 0) state.log.push(`${attacker.name} 레벨 업`);
  }
  let counterDamage = 0;
  if (!killed && !targetWasChanting) {
    const dist = manhattan(attacker.x, attacker.y, target.x, target.y);
    if (dist <= CONFIG.counter.range && dist >= target.rangeMin && dist <= target.rangeMax) {
      counterDamage = Math.max(1, Math.round(calcDamage(state, target, attacker) * CONFIG.counter.damageMult));
      attacker.hp = Math.max(0, attacker.hp - counterDamage);
      attacker.lastHit = 'blade';
      if (attacker.hp > 0) onHit(attacker);
      if (attacker.hp <= 0) {
        attacker.alive = false;
        attacker.chant = null;
      }
      state.log.push(`${target.name} 반격! ${attacker.name}에게 ${counterDamage} 피해`);
    }
  }
  return { ok: true, damage, killed, counterDamage };
}

export function waitUnit(unit) {
  unit.acted = true;
  unit.moved = true;
}
