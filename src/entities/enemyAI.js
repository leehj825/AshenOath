// 적 행동 결정: 공격 가능 시 타격, 없으면 접근 후 공격, 없으면 근접 이동; 시전 결정 (three/DOM 없음)
import { getMoveTiles, getAttackTargets } from '../combat/actions.js';
import { getSkill } from './skills.js';
import { canUseSkill, getSkillTargets } from '../combat/skills.js';
import { manhattan } from '../map/grid.js';

function pickTarget(list) {
  let chant = null;
  for (const t of list) {
    if (t.chant !== null) {
      if (chant === null || t.hp < chant.hp) chant = t;
    }
  }
  if (chant) return chant;
  let best = list[0];
  for (const t of list) {
    if (t.hp < best.hp) best = t;
  }
  return best;
}

const BACKLINE = new Set(['mage', 'cleric', 'archer']);

function pickFoe(state, unit, foes) {
  let pool = foes;
  if (unit.classId === 'ash_wolf') {
    const back = foes.filter((f) => BACKLINE.has(f.classId));
    if (back.length > 0) pool = back;
  }
  let nearest = pool[0];
  for (const f of pool) {
    if (manhattan(unit.x, unit.y, f.x, f.y) < manhattan(unit.x, unit.y, nearest.x, nearest.y)) nearest = f;
  }
  return nearest;
}

function selectTarget(state, unit, list) {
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
  let best = null;
  let bestDist = Infinity;
  for (const tile of getMoveTiles(state, unit)) {
    const d = manhattan(tile.x, tile.y, weak.x, weak.y);
    if (d < bestDist) { bestDist = d; best = { x: tile.x, y: tile.y }; }
  }
  return { moveTo: best, attack: null };
}

export function decideAction(state, unit) {
  if (unit.classId === 'shield_guard') return guardAction(state, unit);

  const foes = state.units.filter((u) => u.alive && u.team !== unit.team);
  if (foes.length === 0) return { moveTo: null, attack: null };

  const here = getAttackTargets(state, unit);
  if (here.length > 0) return { moveTo: null, attack: selectTarget(state, unit, here) };

  const tiles = getMoveTiles(state, unit);
  const ox = unit.x;
  const oy = unit.y;
  for (const tile of tiles) {
    unit.x = tile.x;
    unit.y = tile.y;
    const targets = getAttackTargets(state, unit);
    unit.x = ox;
    unit.y = oy;
    if (targets.length > 0) {
      return { moveTo: { x: tile.x, y: tile.y }, attack: selectTarget(state, unit, targets) };
    }
  }

  const nearest = pickFoe(state, unit, foes);
  let bestDist = manhattan(unit.x, unit.y, nearest.x, nearest.y);
  let best = null;
  for (const tile of tiles) {
    const d = manhattan(tile.x, tile.y, nearest.x, nearest.y);
    if (d < bestDist) {
      bestDist = d;
      best = { x: tile.x, y: tile.y };
    }
  }
  return { moveTo: best, attack: null };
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
