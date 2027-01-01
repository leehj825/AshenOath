// 순수 보충 증원: 증원 확률·발동 (three/DOM 없음)
import { CONFIG } from '../config.js';
import { createUnit, unitAt, easeEnemy } from './state.js';
import { getTile } from '../map/grid.js';

export function reinforceChance(state, extra = 0) {
  const r = CONFIG.reinforce;
  if (state.reinforced >= r.maxTotal) return 0;
  const base = r.perTurn * Math.max(0, state.turn - r.startTurn);
  const bonus = state.torch <= r.lowTorchAt ? r.lowTorchBonus : 0;
  return Math.min(r.maxChance, base + bonus + extra);
}

export function rollReinforcement(state, rng, extra = 0) {
  if (rng() >= reinforceChance(state, extra)) return null;
  const r = CONFIG.reinforce;
  const free = state.spawns.filter((s) => {
    const t = getTile(state.grid, s.x, s.y);
    return !!t && !t.blocked && !unitAt(state, s.x, s.y);
  });
  if (free.length === 0) return null;
  const s = free[Math.floor(rng() * free.length)];
  const unit = easeEnemy(state, createUnit('r' + state.reinforced, r.classId, s.x, s.y));
  state.units.push(unit);
  state.reinforced += 1;
  state.log.push('증원: ' + unit.name + ' 등장');
  return unit;
}
