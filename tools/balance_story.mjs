// 보통 난이도 스토리 밸런스: 권장 레벨 파티를 자동 전투로 돌려 승률을 재고, CONFIG.campaign.storyScale 값을 찾는다.
// usage: node tools/balance_story.mjs [--seeds 30] [--tune]
import { createServer } from 'vite';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const SEEDS = Number(arg('seeds', '30'));
const TUNE = process.argv.includes('--tune');
const queue = [];
globalThis.setTimeout = (fn) => queue.push(fn);
globalThis.clearTimeout = () => {};
const flush = () => { while (queue.length) queue.shift()(); };

const server = await createServer({ logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom' });
const load = (p) => server.ssrLoadModule('/src/' + p);
const [{ setupBattle }, { createCampaign }, { initialParty }, flow, { planAuto }, actions, { useSkill }, turn, { runEnemyPhase }, { battleResult }, { makeRng }, { CONFIG }, { expToNext }] = await Promise.all([
  'core/battleSetup.js', 'core/campaign.js', 'core/party.js', 'core/partyFlow.js', 'entities/autoPlayer.js', 'combat/actions.js', 'combat/skills.js', 'core/turnManager.js', 'core/enemyRunner.js', 'core/objectives.js', 'core/rng.js', 'config.js', 'core/growth.js'].map(load));


function party(zone, level, seed) {
  const c = createCampaign();
  c.party = initialParty();
  for (let z = 0; z <= zone; z++) {
    flow.applyStartEvents(c, z);
    if (z === zone) break;
    for (const ev of flow.eventsAt(c, z, 'end')) flow.applyEvent(c, ev);
    if (z === 3) flow.resolveSerenFate(c, seed % 2 ? 'slain' : 'spared');
  }
  c.roster = c.party.map((m) => ({ id: m.charId, charId: m.charId, jobId: m.jobId, level, exp: 0 }));
  return c;
}

function fight(state) {
  for (let guard = 0; guard < 120; guard++) {
    const ready = state.units.filter((u) => u.alive && u.team === 'player' && !u.acted);
    for (const u of [...ready.filter((x) => x.npc), ...ready.filter((x) => !x.npc)]) {
      if (!u.alive || battleResult(state)) break;
      const { move, action } = planAuto(state, u);
      if (move) actions.moveUnit(state, u, move.x, move.y);
      if (action.type === 'attack') actions.attackUnit(state, u, action.target);
      else if (action.type === 'skill') useSkill(state, u, action.skillId, action.target.x, action.target.y);
      else actions.waitUnit(u);
    }
    if (battleResult(state)) break;
    turn.endPhase(state);
    if (battleResult(state)) break;
    runEnemyPhase(state, { delay: 1 });
    flush();
    if (battleResult(state)) break;
  }
  return battleResult(state) === 'player';
}

function winRate(i, level, mult) {
  const zone = Math.floor(i / 3), node = i % 3;
  let wins = 0, exp = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const c = party(zone, level, seed);
    Object.assign(c, { zoneIndex: zone, nodeIndex: node });
    // setupBattle은 CONFIG.campaign.storyScale을 읽으므로 배율 차이는 배치 뒤에 곱한다
    const state = setupBattle(c, makeRng(seed), seed);
    for (const u of state.units) {
      if (u.team !== 'enemy') continue;
      const k = mult / CONFIG.campaign.storyScale[i];
      u.maxHp = Math.round(u.maxHp * k); u.hp = u.maxHp; u.atk = Math.round(u.atk * k);
    }
    if (fight(state)) wins++;
    const p = state.units.filter((u) => u.team === 'player' && !u.npc);
    exp += p.reduce((s, u) => {
      let total = u.exp;
      for (let l = level; l < u.level; l++) total += expToNext(l);
      return s + total;
    }, 0) / p.length;
  }
  return { rate: wins / SEEDS, exp: exp / SEEDS };
}

const out = [];
for (let i = 0; i < 15; i++) {
  const R = CONFIG.campaign.storyLevels[i];
  const boss = i % 3 === 2;
  let mult = CONFIG.campaign.storyScale[i];
  if (TUNE) {
    const target = boss ? 0.65 : 0.8;
    // 초반은 배우는 구간이라 배율에 상한을 둔다
    let lo = 0.5, hi = [1.3, 1.4, 1.6, 1.8, 1.9, 2, 2.3, 2.5, 2.6, 2.7, 2.8, 2.8, 3.1, 3.2, 3.2][i];
    for (let n = 0; n < 7; n++) {
      const mid = (lo + hi) / 2;
      if (winRate(i, R, mid).rate >= target) lo = mid; else hi = mid;
    }
    mult = Math.round(lo * 20) / 20;
  }
  const at = winRate(i, R, mult);
  const under = winRate(i, Math.max(1, R - 3), mult);
  out.push(mult);
  console.log(`${Math.floor(i / 3) + 1}-${(i % 3) + 1} Lv${R} x${mult}: 승률 ${(at.rate * 100).toFixed(0)}%  (Lv${Math.max(1, R - 3)}: ${(under.rate * 100).toFixed(0)}%)  전투당 경험치 ${at.exp.toFixed(0)}`);
}
console.log('storyScale:', JSON.stringify(out));
await server.close();
process.exit(0);
