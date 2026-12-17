// 이동 범위 계산 및 유닛 이동 실행 (three/DOM 없음)
import { reachable, standableTiles, pathTo } from '../map/pathfinding.js';
import { unitAt } from '../core/state.js';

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
  unit.x = x;
  unit.y = y;
  unit.moved = true;
  return { ok: true, path };
}
