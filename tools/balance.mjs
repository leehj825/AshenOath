// 헤드리스 밸런스 보고: 시드 전투를 돌리고 BALANCE_REPORT.md 생성 (three/DOM 없음)

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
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

function runCase(cse, seedCount, maxTurns = 60) {
  let wins = 0;
  let totalTurns = 0;
  let totalSurv = 0;
  for (let s = 1; s <= seedCount; s++) {
    const c = makeCampaignForCase(cse);
    const state = setupBattle(c, makeRng(s), s);
    playBattle(state, maxTurns);
    if (state.winner === 'player') wins++;
    totalTurns += state.turn;
    totalSurv += aliveUnits(state, 'player').length;
  }
  const count = seedCount;
  return {
    label: cse.label,
    winRate: count ? wins / count : 0,
    avgTurns: count ? totalTurns / count : 0,
    avgSurviving: count ? totalSurv / count : 0,
    count,
  };
}

function renderReport(rows) {
  const pct = (v) => (v * 100).toFixed(1) + '%';
  const one = (v) => v.toFixed(1);
  let out = '# Balance Report\n\n';
  out += 'Generated: ' + new Date().toISOString() + '\n\n';
  out += '| Case | Win Rate | Avg Turns | Avg Surviving |\n';
  out += '|------|----------|-----------|---------------|\n';
  for (const r of rows) {
    out += '| ' + r.label + ' | ' + pct(r.winRate) + ' | ' + one(r.avgTurns) + ' | ' + one(r.avgSurviving) + ' |\n';
  }
  return out;
}

const SEEDS = 30;
const MAX_TURNS = 60;

const rows = buildCases().map((cse) => runCase(cse, SEEDS, MAX_TURNS));

const root = fileURLToPath(new URL('..', import.meta.url));
const outPath = root + '/BALANCE_REPORT.md';
writeFileSync(outPath, renderReport(rows));

console.log('wrote ' + outPath + ' (' + rows.length + ' cases, ' + SEEDS + ' seeds each)');
