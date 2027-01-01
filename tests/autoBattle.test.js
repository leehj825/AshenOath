// 쉬운 모드 + 자동 전투만으로 모든 스테이지를 이길 수 있어야 한다 (성장·장비 없는 레벨 1 파티)
import { describe, it, expect, vi, afterEach } from 'vitest';
import { setupBattle } from '../src/core/battleSetup.js';
import { createCampaign } from '../src/core/campaign.js';
import { initialParty } from '../src/core/party.js';
import { applyStartEvents, applyEvent, eventsAt, resolveSerenFate } from '../src/core/partyFlow.js';
import { planAuto } from '../src/entities/autoPlayer.js';
import { moveUnit, attackUnit, waitUnit } from '../src/combat/actions.js';
import { useSkill } from '../src/combat/skills.js';
import { endPhase, isPhaseOver } from '../src/core/turnManager.js';
import { runEnemyPhase } from '../src/core/enemyRunner.js';
import { battleResult } from '../src/core/objectives.js';
import { makeRng } from '../src/core/rng.js';

const SEEDS = Number(process.env.AUTO_SEEDS ?? 10);

function stageParty(zone, fate) {
  const c = createCampaign();
  c.party = initialParty();
  for (let z = 0; z <= zone; z++) {
    applyStartEvents(c, z);
    if (z === zone) break;
    for (const ev of eventsAt(c, z, 'end')) applyEvent(c, ev);
    if (z === 3) resolveSerenFate(c, fate);
  }
  return c;
}

function autoBattle(state) {
  for (let guard = 0; guard < 200; guard++) {
    const ready = state.units.filter((u) => u.alive && u.team === 'player' && !u.acted);
    for (const u of [...ready.filter((x) => x.npc), ...ready.filter((x) => !x.npc)]) {
      if (!u.alive || battleResult(state)) break;
      const { move, action } = planAuto(state, u);
      if (move) moveUnit(state, u, move.x, move.y);
      if (action.type === 'attack') attackUnit(state, u, action.target);
      else if (action.type === 'skill') useSkill(state, u, action.skillId, action.target.x, action.target.y);
      else waitUnit(u);
    }
    if (battleResult(state)) break;
    expect(isPhaseOver(state)).toBe(true);
    endPhase(state);
    if (battleResult(state)) break;
    runEnemyPhase(state, { delay: 1 });
    vi.runAllTimers();
    if (battleResult(state)) break;
  }
  return { winner: battleResult(state), turns: state.turn };
}

describe('자동 전투 (쉬운 모드)', () => {
  afterEach(() => vi.useRealTimers());

  for (let zone = 0; zone < 5; zone++) {
    for (let node = 0; node < 3; node++) {
      it(`${zone + 1}장 ${node + 1}번 전투`, () => {
        vi.useFakeTimers();
        const failed = [];
        for (let seed = 1; seed <= SEEDS; seed++) {
          const c = stageParty(zone, seed % 2 ? 'slain' : 'spared');
          Object.assign(c, { zoneIndex: zone, nodeIndex: node });
          const { winner, turns } = autoBattle(setupBattle(c, makeRng(seed), seed, { easy: true }));
          if (winner !== 'player') failed.push(`seed ${seed}: ${winner ?? '안 끝남'} (${turns}턴)`);
        }
        expect(failed).toEqual([]);
      }, 60000);
    }
  }
});
