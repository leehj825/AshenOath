// 전투 시작 스모크 검사: 가짜 DOM으로 createBattle을 실행해 시작·갱신·적 턴에서 예외가 없는지 본다.
import { createServer } from 'vite';
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const root = path.resolve(process.argv[2] ?? '.');

function fake() {
  const store = {};
  const fn = function () {};
  return new Proxy(fn, {
    get(_, k) {
      if (k in store) return store[k];
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === 'then') return undefined;
      if (k === 'children' || k === 'childNodes') return (store[k] = []);
      if (k === 'width' || k === 'height' || k === 'clientWidth' || k === 'clientHeight') return 256;
      return (store[k] = fake());
    },
    set(_, k, v) { store[k] = v; return true; },
    apply() { return fake(); },
    construct() { return fake(); },
  });
}
const clicks = [];
globalThis.window = fake();
globalThis.document = fake();
document.createElement = () => { const el = fake(); el.addEventListener = (t, fn) => { if (t === 'click') clicks.push(fn); }; return el; };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.requestAnimationFrame = () => 0;
globalThis.Image = fake();

const server = await createServer({ root, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom' });
let failed = null;
try {
  const load = (p) => server.ssrLoadModule(p);
  const THREE = await load('three');
  const { createCampaign } = await load('/src/core/campaign.js');
  const { setupBattle } = await load('/src/core/battleSetup.js');
  const { makeRng } = await load('/src/core/rng.js');
  const { createBattle } = await load('/src/core/battleController.js');
  const state = setupBattle(createCampaign(), makeRng(1), 1);
  const canvas = fake();
  const scene = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), renderer: { domElement: canvas } };
  const battle = createBattle({ scene, camera: scene.camera, canvas, state, hudRoot: fake(), onEnd() {}, zoneIndex: 0 });
  for (let i = 0; i < 60; i++) battle.update(1 / 30);
  const { runEnemyPhase } = await load('/src/core/enemyRunner.js');
  const { endPhase } = await load('/src/core/turnManager.js');
  for (const u of state.units) if (u.team === 'player') u.acted = true;
  endPhase(state);
  await new Promise((done) => runEnemyPhase(state, { delay: 1, onStep: () => battle.update(0.1), onDone: done }));
  battle.update(0.1);
  battle.dispose();
  // 승리 흐름: 적이 모두 쓰러진 뒤 턴 종료 → onEnd('player') 가 와야 한다
  clicks.length = 0;
  const win = setupBattle(createCampaign(), makeRng(1), 1);
  let won = null;
  const b2 = createBattle({ scene, camera: scene.camera, canvas, state: win, hudRoot: fake(), onEnd: (w) => { won = w; }, zoneIndex: 0 });
  for (const u of win.units) if (u.team === 'enemy') { u.alive = false; u.hp = 0; }
  const t = { dataset: { action: 'end' }, disabled: false };
  t.closest = () => t;
  for (const fn of clicks.slice()) fn({ target: t, stopPropagation() {}, preventDefault() {} });
  for (let i = 0; i < 30; i++) { b2.update(0.1); await new Promise((r) => setTimeout(r, 50)); }
  b2.dispose();
  if (won !== 'player') throw new Error('victory flow broken: onEnd -> ' + won);
  console.log('smoke ok: units=' + state.units.length);
} catch (e) {
  failed = e;
  console.log('smoke FAIL: ' + e.stack.split('\n').slice(0, 6).join('\n'));
}
await server.close();
// 자동 플레이 버그 수정(000-play-*)이 끝난 뒤부터는 타이틀→엔딩 전체 플레이도 매번 통과해야 한다
if (!failed && fs.existsSync(path.join(root, 'tasks/done/000-play-d-burst.md'))) {
  const r = spawnSync(process.execPath, ['tools/playthrough.mjs', '--seeds', '1,3'], { cwd: root, encoding: 'utf8', timeout: 120000 });
  if (r.status !== 0) {
    failed = true;
    console.log('full playthrough FAIL:\n' + (r.stdout ?? '').split('\n').filter((l) => !l.startsWith('THREE.')).slice(-30).join('\n'));
  }
}
process.exit(failed ? 1 : 0);
