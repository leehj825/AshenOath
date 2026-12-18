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

export function decideAction(state, unit) {
  const foes = state.units.filter((u) => u.alive && u.team !== unit.team);
  if (foes.length === 0) return { moveTo: null, attack: null };

  const here = getAttackTargets(state, unit);
  if (here.length > 0) return { moveTo: null, attack: pickTarget(here) };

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
      return { moveTo: { x: tile.x, y: tile.y }, attack: pickTarget(targets) };
    }
  }

  let nearest = foes[0];
  for (const f of foes) {
    if (manhattan(unit.x, unit.y, f.x, f.y) < manhattan(unit.x, unit.y, nearest.x, nearest.y)) {
      nearest = f;
    }
  }
  const bestDist = manhattan(unit.x, unit.y, nearest.x, nearest.y);
  let best = null;
  for (const tile of tiles) {
    const d = manhattan(tile.x, tile.y, nearest.x, nearest.y);
    if (d < bestDist) {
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
