// 승패 판정 완료 검사: node tools/accept_win.mjs <result|wire>. 작업자는 수정 불가.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const u = (team, alive = true, extra = {}) => ({ team, alive, hp: alive ? 10 : 0, classId: 'x', name: team, x: 1, y: 1, ...extra });
const st = (type, units, extra = {}) => ({ zoneIndex: 0, turn: 1, winner: null, objective: { type, turns: 8, npcName: '피난민', exitX: 0, exitY: 0 }, units, ...extra });

if (process.argv[2] === 'result') {
  const { battleResult } = await import('../src/core/objectives.js');
  const p = u('player'), e = u('enemy'), dead = u('enemy', false);
  assert.equal(battleResult(st('rout', [p, e])), null);
  assert.equal(battleResult(st('rout', [p, dead])), 'player');
  assert.equal(battleResult(st('rout', [u('player', false), e])), 'enemy');
  assert.equal(battleResult(st('survive', [p, e])), null);
  assert.equal(battleResult(st('survive', [p, e], { turn: 8 })), 'player');
  assert.equal(battleResult(st('survive', [p, dead])), 'player', 'all enemies dead wins survive');
  assert.equal(battleResult(st('commander', [p, e])), null, 'no commander unit must not win at once');
  assert.equal(battleResult(st('commander', [p, dead])), 'player');
  assert.equal(battleResult(st('commander', [p, e, u('enemy', false, { commander: true })])), 'player');
  assert.equal(battleResult(st('escort', [p, e])), null);
  assert.equal(battleResult(st('escort', [p, dead])), 'player', 'no escort unit falls back to rout');
  assert.equal(battleResult({ units: [p, dead], turn: 1 }), 'player', 'no objective');
} else {
  const src = readFileSync(new URL('../src/core/battleController.js', import.meta.url), 'utf8');
  assert.ok(src.includes('battleResult(state)'), 'controller must use battleResult(state)');
  assert.ok(!src.includes('view.render('), 'view.render does not exist');
  assert.ok(!src.includes('checkObjective('), 'do not assign checkObjective result to state.winner');
  assert.match(src, /function maybeEnd\(\)\s*\{[^}]*battleResult\(state\)/, 'maybeEnd must evaluate battleResult first');
}
console.log('accept_win ok');
