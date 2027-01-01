// 턴 진행, 영창 예약 발동, 승패 판정 (three/DOM 없음)
import { aliveUnits } from './state.js';
import { resolveChants } from '../combat/skills.js';
import { onEnemyPhaseStart } from '../combat/bossMechanics.js';
import { drainTorch } from './torch.js';
import { rollReinforcement } from './reinforce.js';
import { recordTogether } from './learn.js';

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
    const mods = state.modifiers || {};
    if (mods.hpDrain) {
      for (const u of aliveUnits(state)) u.hp = Math.max(1, u.hp - mods.hpDrain);
    }
    startPhase(state, 'player');
  }
}
