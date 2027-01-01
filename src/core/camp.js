// 순수 야영 로직: 야영 가능 판정·회복·증원 (three/DOM 없음)
import { CONFIG } from '../config.js';
import { aliveUnits } from './state.js';
import { manhattan } from '../map/grid.js';
import { sightRadius, refillTorch, drainTorch } from './torch.js';
import { reinforceChance, rollReinforcement } from './reinforce.js';

export function canCamp(state) {
  const mods = state.modifiers || {};
  if (mods.noCamp) return { ok: false, reason: 'camp disabled' };
  if (state.winner) return { ok: false, reason: 'game over' };
  if (state.phase !== 'player') return { ok: false, reason: 'not player phase' };
  if (state.campsLeft <= 0) return { ok: false, reason: 'no camps left' };
  const enemies = aliveUnits(state, 'enemy');
  const players = aliveUnits(state, 'player');
  for (const e of enemies) {
    for (const p of players) {
      if (manhattan(e.x, e.y, p.x, p.y) <= CONFIG.camp.safeDistance) {
        return { ok: false, reason: 'enemies near' };
      }
    }
  }
  return { ok: true };
}

export function doCamp(state) {
  const check = canCamp(state);
  if (!check.ok) return check;
  const heal = (u) => Math.ceil(u.maxHp * CONFIG.camp.healRatio);
  for (const u of aliveUnits(state, 'player')) {
    if (u.npc) continue;
    u.hp = Math.min(u.maxHp, u.hp + heal(u));
    u.mp = u.maxMp;
    u.chant = null;
  }
  for (const u of state.units) {
    if (!u.alive) u.chant = null;
  }
  state.campsLeft -= 1;
  refillTorch(state, CONFIG.torch.campRefill);
  state.turn += 1;
  drainTorch(state);
  const reinforcement = rollReinforcement(state, state.rng, CONFIG.camp.riskBonus);
  state.log.push('파티가 야영');
  return { ok: true, reinforcement };
}

export default { canCamp, doCamp };
