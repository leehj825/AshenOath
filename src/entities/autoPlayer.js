// 자동 전투: 아군 한 명의 이번 행동을 고른다 (three/DOM 없음)
import { getMoveTiles, calcDamage } from '../combat/actions.js';
import { getSkillTargets } from '../combat/skills.js';
import { getSkill, getUnlockedSkills } from './skills.js';
import { distanceField } from '../map/pathfinding.js';
import { manhattan } from '../map/grid.js';
import { getZone } from './zones.js';

const HEAL_BELOW = 0.65;

// 현재 칸과 이동 가능한 칸마다 그 자리에 선 것처럼 fn을 실행한다
function forEachStand(state, unit, fn) {
  const { x, y } = unit;
  for (const tile of [{ x, y }, ...getMoveTiles(state, unit)]) {
    unit.x = tile.x;
    unit.y = tile.y;
    fn(tile.x === x && tile.y === y ? null : { x: tile.x, y: tile.y });
    unit.x = x;
    unit.y = y;
  }
}

function isLeader(state, foe) {
  return !!foe.commander || foe.classId === getZone(state.zoneIndex ?? 0).boss;
}

function bestHeal(state, unit) {
  const skills = getUnlockedSkills(unit).filter((id) => {
    const s = getSkill(id);
    return s.kind === 'heal' && !s.chant;
  });
  let best = null;
  forEachStand(state, unit, (move) => {
    for (const skillId of skills) {
      for (const target of getSkillTargets(state, unit, skillId)) {
        const ratio = target.hp / target.maxHp;
        if (ratio < HEAL_BELOW && (!best || ratio < best.ratio)) {
          best = { ratio, move, action: { type: 'skill', skillId, target } };
        }
      }
    }
  });
  return best;
}

function bestStrike(state, unit) {
  const skills = getUnlockedSkills(unit).filter((id) => {
    const s = getSkill(id);
    return s.kind === 'damage' && !s.chant;
  });
  const foes = state.units.filter((u) => u.alive && u.team !== unit.team);
  let best = null;
  forEachStand(state, unit, (move) => {
    const exposed = foes.filter((f) => manhattan(unit.x, unit.y, f.x, f.y) === 1).length;
    const consider = (target, damage, action) => {
      const kill = damage >= target.hp;
      const score = damage + (kill ? 100 : 0) + (isLeader(state, target) ? 20 : 0) - exposed - target.hp / 1000;
      if (!best || score > best.score) best = { score, move, action };
    };
    for (const target of foes) {
      const d = manhattan(unit.x, unit.y, target.x, target.y);
      if (d >= unit.rangeMin && d <= unit.rangeMax) {
        consider(target, calcDamage(state, unit, target), { type: 'attack', target });
      }
    }
    for (const skillId of skills) {
      const skill = getSkill(skillId);
      for (const target of getSkillTargets(state, unit, skillId)) {
        const raw = skill.stat === 'atk'
          ? unit.atk + skill.power - (skill.ignoreDef ? 0 : target.def)
          : unit.mag + skill.power - target.res;
        consider(target, Math.max(1, raw), { type: 'skill', skillId, target });
      }
    }
  });
  return best;
}

// goal까지 길 거리가 가장 짧아지는 칸
function approach(state, unit, goal) {
  const dist = distanceField(state.grid, goal, unit.jump);
  let bestDist = dist(unit.x, unit.y);
  let best = null;
  for (const tile of getMoveTiles(state, unit)) {
    const d = dist(tile.x, tile.y);
    if (d < bestDist) { bestDist = d; best = { x: tile.x, y: tile.y }; }
  }
  return best;
}

export function planAuto(state, unit) {
  const wait = { type: 'wait' };
  // 호위 대상은 싸우지 않고 출구로 간다
  if (unit.npc) {
    const o = state.objective;
    const move = o?.type === 'escort' ? approach(state, unit, { x: o.exitX, y: o.exitY }) : null;
    return { move, action: wait };
  }
  const found = bestHeal(state, unit) ?? bestStrike(state, unit);
  if (found) return { move: found.move, action: found.action };
  const foes = state.units.filter((u) => u.alive && u.team !== unit.team);
  const leaders = foes.filter((f) => isLeader(state, f));
  let goal = null;
  let goalDist = Infinity;
  for (const f of leaders.length ? leaders : foes) {
    const d = distanceField(state.grid, f, unit.jump)(unit.x, unit.y);
    if (d < goalDist) { goalDist = d; goal = f; }
  }
  return { move: goal ? approach(state, unit, goal) : null, action: wait };
}

export default planAuto;
