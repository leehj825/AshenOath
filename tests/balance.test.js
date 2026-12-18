// 밸런스 테스트: 3 시드/case 헤드리스 전투의 정합성 검증 (three/DOM 없음)
import { describe, it, expect } from 'vitest';
import { createCampaign } from '../src/core/campaign.js';
import { setupBattle } from '../src/core/battleSetup.js';
import { makeRng } from '../src/core/rng.js';
import { decideAction, decideCast } from '../src/entities/enemyAI.js';
import { moveUnit, attackUnit, waitUnit } from '../src/combat/actions.js';
import { useSkill } from '../src/combat/skills.js';
import { endPhase, checkWinner } from '../src/core/turnManager.js';
import { aliveUnits } from '../src/core/state.js';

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

function buildCases() {
  const cases = [];
  for (let zi = 0; zi < 5; zi++) {
    cases.push({ label: 'zone ' + (zi + 1) + ' normal', zoneIndex: zi, nodeIndex: 0, endless: false });
    cases.push({ label: 'zone ' + (zi + 1) + ' boss', zoneIndex: zi, nodeIndex: 2, endless: false });
  }
  for (const d of [1, 5, 10, 20, 30, 40]) {
    cases.push({ label: 'endless depth ' + d, depth: d, endless: true });
  }
  return cases;
}

function makeCampaignForCase(cse) {
  const c = createCampaign();
  if (cse.endless) {
    c.endless = true;
    c.depth = cse.depth;
  } else {
    c.zoneIndex = cse.zoneIndex;
    c.nodeIndex = cse.nodeIndex;
  }
  return c;
}

const MAX_TURNS = 60;

for (const cse of buildCases()) {
  it('runs ' + cse.label + ' without throwing and within cap', () => {
    for (let s = 1; s <= 3; s++) {
      const c = makeCampaignForCase(cse);
      const state = setupBattle(c, makeRng(s), s);
      expect(() => playBattle(state, MAX_TURNS)).not.toThrow();
      expect(state.turn).toBeLessThanOrEqual(MAX_TURNS + 1);
      const surviving = aliveUnits(state, 'player').length;
      expect(Number.isNaN(surviving)).toBe(false);
      expect(Number.isNaN(state.turn)).toBe(false);
    }
  });
}
