// 헤드리스 전투 시뮬레이터: 충돌/무한루프 회귀 테스트 (three/DOM 없음)
import { describe, it, expect } from 'vitest';
import { makeRng } from '../src/core/rng.js';
import { createCampaign, completeNode } from '../src/core/campaign.js';
import { setupBattle } from '../src/core/battleSetup.js';
import { decideAction, decideCast } from '../src/entities/enemyAI.js';
import { moveUnit, attackUnit, waitUnit } from '../src/combat/actions.js';
import { useSkill } from '../src/combat/skills.js';
import { endPhase, checkWinner } from '../src/core/turnManager.js';
import { aliveUnits } from '../src/core/state.js';
import { getTile } from '../src/map/grid.js';

function playBattle(state, maxTurns = 60) {
  let phases = 0;
  while (!state.winner && state.turn <= maxTurns) {
    const team = state.phase;
    for (const u of state.units) {
      if (!u.alive || u.team !== team) continue;
      const c = decideCast(state, u);
      if (c) {
        useSkill(state, u, c.skillId, c.tx, c.ty);
      } else {
        const d = decideAction(state, u);
        if (d.moveTo) moveUnit(state, u, d.moveTo.x, d.moveTo.y);
        if (d.attack) attackUnit(state, u, d.attack);
      }
      waitUnit(u);
    }
    checkWinner(state);
    endPhase(state);
    phases++;
    if (phases > 500) break;
  }
  return state;
}

function assertInvariants(state) {
  const occupancy = new Map();
  for (const u of aliveUnits(state)) {
    expect(u.hp).toBeGreaterThanOrEqual(0);
    expect(u.hp).toBeLessThanOrEqual(u.maxHp);
    const key = u.x + ',' + u.y;
    expect(occupancy.has(key)).toBe(false);
    occupancy.set(key, u);
    const tile = getTile(state.grid, u.x, u.y);
    expect(tile).not.toBeNull();
    expect(tile.blocked).toBe(false);
  }
}

for (let seed = 1; seed <= 10; seed++) {
  it('plays a battle to completion for seed ' + seed, () => {
    const c = createCampaign();
    const state = setupBattle(c, makeRng(seed), seed);
    expect(() => playBattle(state, 60)).not.toThrow();
    expect(Boolean(state.winner) || state.turn > 60).toBe(true);
    assertInvariants(state);
  });
}

it('plays the zone-4 boss battle without throwing', () => {
  const c = createCampaign();
  for (let i = 0; i < 14; i++) completeNode(c);
  const state = setupBattle(c, makeRng(1), 1);
  expect(state.units.some((u) => u.classId === 'ash_lord')).toBe(true);
  expect(() => playBattle(state, 60)).not.toThrow();
  expect(Boolean(state.winner) || state.turn > 60).toBe(true);
  assertInvariants(state);
});
