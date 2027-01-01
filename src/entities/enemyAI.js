// 적 행동 결정: 공격 가능 시 타격, 없으면 접근 후 공격, 없으면 근접 이동; 시전 결정 (three/DOM 없음)
import { CONFIG } from '../config.js';
import { getMoveTiles, getAttackTargets } from '../combat/actions.js';
import { getSkill } from './skills.js';
import { canUseSkill, getSkillTargets } from '../combat/skills.js';
import { manhattan, neighbors4, getTile } from '../map/grid.js';
import { createUnit, unitAt, easeEnemy } from '../core/state.js';
import { distanceField } from '../map/pathfinding.js';

function pickTarget(list) {
  let chant = null;
  for (const t of list) {
    if (t.chant !== null) {
      if (chant === null || t.hp < chant.hp) chant = t;
    }
  }
  if (chant) return chant;
  const casters = list.filter((t) => t.mag > 0);
  const pool = casters.length > 0 ? casters : list;
  let best = pool[0];
  for (const t of pool) {
    if (t.def < best.def || (t.def === best.def && t.hp < best.hp)) best = t;
  }
  return best;
}

const BACKLINE = new Set(['mage', 'cleric', 'archer']);

// 길 거리가 가장 짧은 상대 (길이 없으면 첫 상대)
function nearestByPath(state, unit, list) {
  let best = list[0];
  let bestDist = Infinity;
  for (const f of list) {
    const d = distanceField(state.grid, f, unit.jump)(unit.x, unit.y);
    if (d < bestDist) { bestDist = d; best = f; }
  }
  return best;
}

// 이번 이동으로 goal에 길 거리상 가장 가까워지는 칸 (더 가까워질 칸이 없으면 null)
function stepToward(state, unit, tiles, goal) {
  const dist = distanceField(state.grid, goal, unit.jump);
  let bestDist = dist(unit.x, unit.y);
  let best = null;
  for (const tile of tiles) {
    const d = dist(tile.x, tile.y);
    if (d < bestDist) { bestDist = d; best = { x: tile.x, y: tile.y }; }
  }
  return best;
}

function pickFoe(state, unit, foes) {
  const chanting = foes.filter((f) => f.chant);
  if (chanting.length > 0) return nearestByPath(state, unit, chanting);
  const npcs = foes.filter((f) => f.npc && manhattan(unit.x, unit.y, f.x, f.y) <= unit.mov + unit.rangeMax);
  if (npcs.length > 0) return nearestByPath(state, unit, npcs);
  let pool = foes;
  if (unit.classId === 'ash_wolf') {
    const back = foes.filter((f) => BACKLINE.has(f.classId));
    if (back.length > 0) pool = back;
  }
  return nearestByPath(state, unit, pool);
}

function selectTarget(state, unit, list) {
  const npc = list.find((t) => t.npc);
  if (npc) return npc;
  if (unit.classId === 'ash_wolf') {
    const back = list.filter((t) => BACKLINE.has(t.classId));
    return pickTarget(back.length > 0 ? back : list);
  }
  return pickTarget(list);
}

const HEAL_THRESHOLD = 0.7;

function findHealTarget(state, unit) {
  let best = null;
  for (const u of state.units) {
    if (!u.alive || u.team !== unit.team || u === unit) continue;
    if (u.hp >= u.maxHp * HEAL_THRESHOLD) continue;
    const d = manhattan(unit.x, unit.y, u.x, u.y);
    if (d < unit.rangeMin || d > unit.rangeMax) continue;
    if (best === null || u.hp < best.hp) best = u;
  }
  return best;
}

function guardAction(state, unit) {
  const foes = state.units.filter((u) => u.alive && u.team !== unit.team);
  if (foes.length === 0) return { moveTo: null, attack: null };
  const here = getAttackTargets(state, unit);
  if (here.length > 0) return { moveTo: null, attack: pickTarget(here) };
  const allies = state.units.filter((u) => u.alive && u.team === unit.team && u !== unit);
  const pool = allies.length > 0 ? allies : foes;
  let weak = pool[0];
  for (const a of pool) if (a.hp < weak.hp) weak = a;
  return { moveTo: stepToward(state, unit, getMoveTiles(state, unit), weak), attack: null };
}

function kiteAction(state, unit) {
  const foes = state.units.filter((u) => u.alive && u.team !== unit.team);
  if (foes.length === 0) return { moveTo: null, attack: null };
  const tiles = getMoveTiles(state, unit);
  let best = null;
  let bestDist = -Infinity;
  for (const tile of tiles) {
    let d = Infinity;
    for (const f of foes) {
      const dist = manhattan(tile.x, tile.y, f.x, f.y);
      if (dist < d) d = dist;
    }
    if (d > bestDist) { bestDist = d; best = { x: tile.x, y: tile.y }; }
  }
  return { moveTo: best, attack: null };
}

function adjacencyDanger(x, y, foes) {
  let n = 0;
  for (const f of foes) if (manhattan(x, y, f.x, f.y) === 1) n++;
  return n;
}

export function decideAction(state, unit) {
  if (unit.classId === 'shield_guard') return guardAction(state, unit);
  if (unit.classId === 'necromancer') return kiteAction(state, unit);

  const foes = state.units.filter((u) => u.alive && u.team !== unit.team);
  if (foes.length === 0) return { moveTo: null, attack: null };

  const here = getAttackTargets(state, unit);
  if (here.length > 0) return { moveTo: null, attack: selectTarget(state, unit, here) };

  const tiles = getMoveTiles(state, unit);
  const ox = unit.x;
  const oy = unit.y;
  let firstDangerous = null;
  for (const tile of tiles) {
    unit.x = tile.x;
    unit.y = tile.y;
    const targets = getAttackTargets(state, unit);
    unit.x = ox;
    unit.y = oy;
    if (targets.length === 0) continue;
    const action = { moveTo: { x: tile.x, y: tile.y }, attack: selectTarget(state, unit, targets) };
    if (adjacencyDanger(tile.x, tile.y, foes) < CONFIG.ai.dangerAdjacency) return action;
    if (!firstDangerous) firstDangerous = action;
  }
  if (firstDangerous) return firstDangerous;

  return { moveTo: stepToward(state, unit, tiles, pickFoe(state, unit, foes)), attack: null };
}

export function decideCast(state, unit) {
  for (const id of unit.skills ?? []) {
    const skill = getSkill(id);
    if (!skill || skill.kind !== 'damage') continue;
    if (!canUseSkill(unit, id)) continue;
    const targets = getSkillTargets(state, unit, id);
    if (targets.length === 0) continue;
    const t = pickTarget(targets);
    return { skillId: id, tx: t.x, ty: t.y };
  }
  return null;
}

export function trySummon(state, necromancer) {
  if (necromancer.classId !== 'necromancer' || !necromancer.alive) return null;
  if (state.turn % 3 !== 0) return null;
  let spot = null;
  for (const n of neighbors4(state.grid, necromancer.x, necromancer.y)) {
    const tile = getTile(state.grid, n.x, n.y);
    if (!tile || tile.blocked) continue;
    if (unitAt(state, n.x, n.y)) continue;
    spot = n;
    break;
  }
  if (!spot) return null;
  const unit = easeEnemy(state, createUnit('s' + state.reinforced, 'skeleton', spot.x, spot.y));
  state.units.push(unit);
  state.reinforced += 1;
  state.log.push('Summon: ' + unit.name + ' rises');
  return unit;
}
