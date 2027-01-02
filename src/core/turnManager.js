// 턴 진행, 영창 예약 발동, 승패 판정 (three/DOM 없음)
import { aliveUnits } from './state.js';
import { resolveChants } from '../combat/skills.js';
import { onEnemyPhaseStart } from '../combat/bossMechanics.js';
import { drainTorch } from './torch.js';
import { rollReinforcement } from './reinforce.js';
import { recordTogether } from './learn.js';
import { CONFIG } from '../config.js';
import { unitAt } from './state.js';
import { getTile, manhattan } from '../map/grid.js';

// 기다리던 아군이 남쪽 출발 지점 근처의 빈칸으로 들어온다
function arriveAlly(state) {
  if (!state.ally || state.turn < state.ally.turn) return;
  const [sx, sy] = CONFIG.campaign.playerStarts[0];
  const free = [];
  for (let y = 0; y < state.grid.h; y++) {
    for (let x = 0; x < state.grid.w; x++) {
      const t = getTile(state.grid, x, y);
      if (t && !t.blocked && !unitAt(state, x, y)) free.push({ x, y, d: manhattan(x, y, sx, sy) });
    }
  }
  free.sort((a, b) => a.d - b.d);
  if (!free.length) return;
  const { unit } = state.ally;
  Object.assign(unit, { x: free[0].x, y: free[0].y, acted: false, moved: false });
  state.units.push(unit);
  state.ally = null;
  state.arrived = unit.charId;
  state.log.push('지원: ' + unit.name + ' 도착');
}

export function checkWinner(state) {
  const players = aliveUnits(state, 'player');
  const enemies = aliveUnits(state, 'enemy');

  let winner = null;
  if (enemies.length === 0) winner = 'player';
  else if (players.length === 0) winner = 'enemy';

  if (winner) state.winner = winner;
  return winner;
}

export function startPhase(state, team) {
  state.phase = team;
  for (const u of aliveUnits(state, team)) {
    u.acted = false;
    u.moved = false;
    if (u.cooldowns) {
      for (const k of Object.keys(u.cooldowns)) {
        if (u.cooldowns[k] > 0) u.cooldowns[k] -= 1;
      }
    }
  }
  state.events = resolveChants(state, team);
  if (team === 'enemy') {
    for (const ev of onEnemyPhaseStart(state)) state.events.push(ev);
  }
  checkWinner(state);
}

export function isPhaseOver(state) {
  const team = state.phase;
  const units = aliveUnits(state, team).filter((u) => !u.npc);
  if (units.length === 0) return true;
  return units.every((u) => u.acted === true);
}

export function endPhase(state) {
  if (checkWinner(state) !== null) return;
  for (const u of state.units) {
    if (!u.alive) u.chant = null;
  }

  if (state.phase === 'player') {
    recordTogether(state);
    startPhase(state, 'enemy');
  } else {
    state.turn += 1;
    drainTorch(state);
    rollReinforcement(state, state.rng);
    arriveAlly(state);
    const mods = state.modifiers || {};
    if (mods.hpDrain) {
      for (const u of aliveUnits(state)) u.hp = Math.max(1, u.hp - mods.hpDrain);
    }
    startPhase(state, 'player');
  }
}
