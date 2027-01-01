// 자동 플레이 검사: 실제 main.js를 가짜 DOM·가상 시계에서 돌려 타이틀→보스→엔딩→무한 회랑까지 버튼/타일을 눌러 본다.
// usage: node tools/playthrough.mjs [--seeds 1,2,3] [--fuzz 0.15] [--root .] [--trace]
import { createServer } from 'vite';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const root = path.resolve(arg('root', '.'));
const SEEDS = String(arg('seeds', '1,2,3')).split(',').map(Number);
const FUZZ = Number(arg('fuzz', '0.15'));
const TRACE = process.argv.includes('--trace');
const realSetTimeout = setTimeout;

// ---------- 문제 수집 ----------
const found = new Map();
let context = '';
function report(kind, msg, stack = '') {
  const where = stack.split('\n').filter((l) => l.includes('/src/')).slice(0, 4).map((l) => l.trim().replace(root, '')).join(' <- ');
  const key = kind + '|' + msg.slice(0, 120) + '|' + where.split(' <- ')[0];
  const f = found.get(key);
  if (f) { f.count++; return; }
  found.set(key, { kind, msg: msg.slice(0, 300), where, context, count: 1 });
}
const caught = (e) => report('error', String(e?.message ?? e), String(e?.stack ?? ''));
process.on('unhandledRejection', caught);

// ---------- 가상 시계 ----------
let now = 0, nextId = 1;
const timers = new Map();
const addTimer = (fn, ms, every) => { const id = nextId++; timers.set(id, { fn, at: now + Math.max(1, ms || 0), every: every ? Math.max(1, ms || 0) : 0 }); return id; };
globalThis.setTimeout = (fn, ms, ...a) => addTimer(() => fn(...a), ms, false);
globalThis.setInterval = (fn, ms, ...a) => addTimer(() => fn(...a), ms, true);
globalThis.clearTimeout = globalThis.clearInterval = (id) => timers.delete(id);
let frames = [];
globalThis.requestAnimationFrame = (fn) => { frames.push(fn); return nextId++; };
globalThis.cancelAnimationFrame = () => {};
Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true });
function advance(ms) {
  for (let t = 0; t < ms; t += 50) {
    now += 50;
    for (const [id, tm] of [...timers]) {
      if (tm.at > now || !timers.has(id)) continue;
      if (tm.every) tm.at = now + tm.every; else timers.delete(id);
      try { tm.fn(); } catch (e) { caught(e); }
    }
    const f = frames; frames = [];
    for (const fn of f) { try { fn(now); } catch (e) { caught(e); } }
  }
}

// ---------- 가짜 DOM ----------
const anything = () => new Proxy(function () {}, {
  get(t, k) { if (k === Symbol.toPrimitive) return () => 0; if (k === 'then') return undefined; if (!(k in t) || k === 'name' || k === 'length') t['_' + String(k)] ??= anything(); return t['_' + String(k)]; },
  apply: () => anything(), construct: () => anything(),
});
class El {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase(); this.children = []; this.parentNode = null; this.listeners = {};
    this.style = { setProperty() {} }; this.dataset = {}; this.disabled = false; this.hidden = false;
    this.className = ''; this._text = ''; this.width = 1280; this.height = 720; this.clientWidth = 1280; this.clientHeight = 720;
    this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false };
  }
  appendChild(c) { c.remove?.(); c.parentNode = this; this.children.push(c); return c; }
  append(...c) { for (const x of c) if (x instanceof El) this.appendChild(x); }
  prepend(c) { this.appendChild(c); this.children.unshift(this.children.pop()); }
  insertBefore(c, ref) { this.appendChild(c); const i = this.children.indexOf(ref); if (i >= 0) this.children.splice(i, 0, this.children.pop()); return c; }
  removeChild(c) { c.remove(); return c; }
  replaceChildren(...c) { this.textContent = ''; this.append(...c); }
  remove() { const p = this.parentNode; if (p) p.children.splice(p.children.indexOf(this), 1); this.parentNode = null; }
  get firstChild() { return this.children[0] ?? null; }
  get lastChild() { return this.children.at(-1) ?? null; }
  get parentElement() { return this.parentNode; }
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(''); }
  set textContent(v) { for (const c of this.children) c.parentNode = null; this.children = []; this._text = String(v); }
  get innerText() { return this.textContent; } set innerText(v) { this.textContent = v; }
  get innerHTML() { return this.textContent; } set innerHTML(v) { this.textContent = v; }
  addEventListener(t, fn) { (this.listeners[t] ??= []).push(fn); }
  removeEventListener(t, fn) { this.listeners[t] = (this.listeners[t] ?? []).filter((f) => f !== fn); }
  setAttribute(k, v) { this[k] = v; }
  getAttribute(k) { return this[k] ?? null; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 720, right: 1280, bottom: 720 }; }
  getContext() { return anything(); }
  toDataURL() { return ''; }
  contains(x) { for (; x; x = x.parentNode) if (x === this) return true; return false; }
  closest() { for (let x = this; x; x = x.parentNode) if (x.dataset.action) return x; return null; }
  querySelector() { return null; } querySelectorAll() { return []; }
  focus() {} blur() {} setPointerCapture() {} releasePointerCapture() {}
}
function fire(el, type, extra = {}) {
  let stopped = false;
  const e = { type, target: el, button: 0, clientX: 640, clientY: 360, pointerId: 1, preventDefault() {}, stopPropagation() { stopped = true; }, ...extra };
  for (let x = el; x && !stopped; x = x.parentNode) {
    e.currentTarget = x;
    for (const fn of [...(x.listeners[type] ?? [])]) { try { fn(e); } catch (err) { caught(err); } }
  }
}
let body, head, canvas, hud, win, store;
function freshDom() {
  body = new El('body'); head = new El('head'); canvas = new El('canvas'); hud = new El('div');
  body.append(canvas, hud);
  win = new El('window'); body.parentNode = null;
  Object.assign(win, { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, confirm: () => true, alert() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout, requestAnimationFrame: globalThis.requestAnimationFrame });
  globalThis.window = win;
  globalThis.document = { body, head, documentElement: new El('html'), createElement: (t) => new El(t), createElementNS: (n, t) => new El(t), createTextNode: (s) => { const e = new El('#text'); e.textContent = s; return e; }, getElementById: (id) => (id === 'game' ? canvas : id === 'hud' ? hud : null), querySelector: () => null, addEventListener: (t, f) => win.addEventListener(t, f), removeEventListener: (t, f) => win.removeEventListener(t, f) };
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  globalThis.Image = El;
}
const key = (k) => { const e = { key: k, preventDefault() {}, stopPropagation() {} }; for (const fn of [...(win.listeners.keydown ?? [])]) { try { fn(e); } catch (err) { caught(err); } } };

// ---------- 게임 로드 (화면 의존 부분만 바꿔치기) ----------
const SIMULATE = process.argv.includes('--simulate-fixes');
// --auto: 모든 전투를 '자동 전투' 버튼으로만, 체력 보정 없이 진행한다
const AUTO = process.argv.includes('--auto');
function patch(id, code) {
  if (SIMULATE && id.endsWith('/src/core/battleSetup.js')) return code.replace("startPhase(state, 'player');", "{ const n = campaign.endless ? null : getCurrentNode(campaign); state.objective = createObjective(n ? pickObjective(n.zoneIndex, n.nodeIndex, n.nodeType) : 'rout'); } startPhase(state, 'player');");
  if (SIMULATE && id.endsWith('/src/combat/skills.js')) return code.replace('const killed = !target.alive;', 'if (target.hp === 0) target.alive = false; const killed = !target.alive;');
  if (id.endsWith('/src/core/scene.js')) return `
    import * as THREE from 'three';
    export function computeViewport(w, h, dpr) { return { w, h, dpr, aspect: w / h }; }
    export function createScene(canvas) {
      const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 500);
      scene.userData.ambient = new THREE.AmbientLight(); scene.userData.target = new THREE.Vector3();
      const noop = () => {};
      return { scene, camera, light: new THREE.DirectionalLight(), renderer: { domElement: canvas, render: noop, setSize: noop, setPixelRatio: noop },
        render: noop, resize: noop, setZone: noop, setTarget: (x, y, z) => scene.userData.target.set(x, y, z), getTarget: () => scene.userData.target, setView: noop, setZoom: noop, getZoom: () => 1 };
    }
    export default createScene;`;
  if (id.endsWith('/src/map/picking.js')) return code.replace(/export function createPicker/, 'function __realPicker') + '\nexport function createPicker() { return () => globalThis.__tile; }';
  if (id.endsWith('/src/map/worldMap.js')) return code.replace('function pick(raycaster) {', 'function pick(raycaster) { return globalThis.__node;');
  if (id.endsWith('/src/core/battleController.js')) return code.replace('const view = createBattleView(', 'globalThis.__state = state; const view = globalThis.__view = createBattleView(');
  return null;
}

// ---------- 화면 읽기 ----------
const shown = (el) => el.style.display !== 'none' && !el.hidden;
function walk(el, out = []) { if (!shown(el)) return out; out.push(el); for (const c of el.children) walk(c, out); return out; }
const buttons = (from = body) => walk(from).filter((e) => e.tagName === 'BUTTON' && !e.disabled);
const clickables = (from) => walk(from).filter((e) => e !== from && !e.disabled && (e.tagName === 'BUTTON' || e.listeners.click?.length));
const byText = (re) => buttons().find((b) => re.test(b.textContent));
const overlays = () => body.children.filter((c) => c !== canvas && c !== hud && shown(c) && c.tagName === 'DIV');
const describe = () => `overlays=[${overlays().map((o) => o.textContent.replace(/<[^>]*>/g, '').slice(0, 60)).join(' / ')}] buttons=[${buttons().map((b) => b.textContent).join(',').replace(/<[^>]*>/g, '').slice(0, 160)}]`;

function loadSave() {
  for (const v of store.values()) { try { const o = JSON.parse(v); const c = o.campaign ?? o; if (c && 'zoneIndex' in c) return c; } catch {} }
  return null;
}

// ---------- 플레이 ----------
let rand;
const chance = (p) => rand() < p;
const oneOf = (a) => a[Math.floor(rand() * a.length)];
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const trail = [];
const tap = (x, y) => {
  const s = globalThis.__state;
  if (s) { trail.push({ tap: x + ',' + y, pos: s.units.filter((u) => u.alive).map((u) => `${u.id}@${u.x},${u.y}`), log: s.log.length }); if (trail.length > 6) trail.shift(); } globalThis.__tile = { x, y }; fire(canvas, 'click'); };
const settle = () => { for (let i = 0; i < 100 && globalThis.__view?.busy(); i++) advance(100); advance(100); const sk = byText(/^건너뛰기$/); if (sk) { fire(sk, 'click'); advance(100); } };
const hudBtn = (action) => buttons(hud).find((b) => b.dataset.action === action);
const press = (b) => { if (b) { fire(b, 'click'); settle(); } return !!b; };

function invariants(s) {
  const seen = new Set();
  for (const u of s.units) {
    if (!u.alive) continue;
    if (![u.x, u.y, u.hp, u.maxHp, u.atk, u.def, u.mp].every(Number.isFinite)) report('invariant', `unit ${u.classId} has non-finite stats`);
    if (u.x < 0 || u.y < 0 || u.x >= s.grid.w || u.y >= s.grid.h) report('invariant', `unit ${u.classId} outside map`);
    const k = u.x + ',' + u.y;
    if (seen.has(k)) { const two = s.units.filter((o) => o.alive && o.x === u.x && o.y === u.y).map((o) => o.id + ':' + o.classId); report('invariant', 'two living units on one tile'); if (TRACE) console.log('OVERLAP', k, two.join(' '), JSON.stringify(trail.map((t) => ({ tap: t.tap, at: t.pos.filter((p) => two.some((w) => p.startsWith(w.split(':')[0] + '@'))), log: t.log }))), s.log.slice(-8).join(' / ')); }
    seen.add(k);
    if (u.hp <= 0) report('invariant', `unit ${u.classId} alive with hp<=0`);
  }
}

// 한 아군의 차례: 실제 클릭과 HUD 버튼만 사용
function actUnit(s, u, R) {
  tap(u.x, u.y); settle();
  const foes = () => s.units.filter((e) => e.alive && e.team === 'enemy');
  const skills = () => buttons(hud).filter((b) => b.dataset.action?.startsWith('skill:'));
  const trySkill = () => {
    const list = skills();
    if (!list.length) return false;
    const b = oneOf(list); const id = b.dataset.action.slice(6);
    press(b);
    const targets = R.getSkillTargets(s, u, id);
    const foe = targets.find((t) => foes().some((e) => e.x === t.x && e.y === t.y));
    const t = foe ?? (targets.length ? oneOf(targets) : null);
    if (!t) { key('Escape'); return false; }
    tap(t.x, t.y); settle();
    return u.acted;
  };
  if (chance(FUZZ)) { const b = skills()[0]; if (b) { press(b); const other = s.units.find((o) => o.alive && o !== u); if (other) tap(other.x, other.y); key('Escape'); settle(); tap(u.x, u.y); } }
  if (chance(FUZZ)) { key('t'); key('t'); }
  if (chance(FUZZ / 3) && hudBtn('burn')) { press(hudBtn('burn')); if (u.acted) return; }
  if (chance(0.4) && trySkill()) return;
  const inRange = () => R.getAttackTargets(s, u)[0];
  if (!inRange() && !u.moved) {
    const moves = R.getMoveTiles(s, u);
    if (moves.length && foes().length) {
      const goal = (m) => Math.min(...foes().map((e) => dist(m, e)));
      const m = chance(FUZZ) ? oneOf(moves) : moves.reduce((a, b) => (goal(b) < goal(a) ? b : a));
      tap(m.x, m.y); settle();
      if (chance(FUZZ) && hudBtn('cancel')) { press(hudBtn('cancel')); tap(u.x, u.y); tap(m.x, m.y); settle(); }
      if (chance(FUZZ)) { fire(canvas, 'contextmenu'); settle(); }
    }
  }
  if (!s.winner && !u.acted && u.alive) {
    const t = inRange();
    if (t) { tap(u.x, u.y); tap(t.x, t.y); settle(); }
  }
  if (!s.winner && !u.acted && u.alive) settle();
  if (!s.winner && !u.acted && u.alive && !trySkill()) { settle(); tap(u.x, u.y); if (!press(hudBtn('wait')) && !s.winner) report('stuck', `cannot finish turn of ${u.classId}: wait button unavailable; alive=${u.alive} hp=${u.hp} moved=${u.moved} acted=${u.acted} phase=${s.phase} winner=${s.winner} sameTile=${s.units.filter((o) => o !== u && o.alive && o.x === u.x && o.y === u.y).map((o) => o.classId)} motion=${globalThis.__view.motion.longest().toFixed(2)} overlays=${overlays().length}`); }
}

async function playRun(seed) {
  let a = seed * 2654435761 >>> 0;
  rand = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Math.random = rand;
  now = 0; timers.clear(); frames = []; store = new Map(); freshDom();
  globalThis.__state = globalThis.__view = globalThis.__node = null;

  const server = await createServer({ root, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom',
    plugins: [{ name: 'playtest', enforce: 'pre', transform: (code, id) => patch(id.split('?')[0], code) }] });
  const stats = { battles: [], endless: 0, ending: false, defeats: 0, stopped: '' };
  try {
    await server.ssrLoadModule('/src/main.js');
    const R = { ...(await server.ssrLoadModule('/src/combat/actions.js')), ...(await server.ssrLoadModule('/src/combat/skills.js')) };
    let seenState = null, idle = 0, rounds = 0, lastSig = '', forced = false, lostOnce = false, loseState = null, partyOpened = 0;
    for (let step = 0; step < 6000; step++) {
      if (step % 20 === 0) await new Promise((r) => realSetTimeout(r, 0));
      const s = globalThis.__state;
      const save = loadSave();
      context = `seed ${seed}` + (s ? ` zone ${s.zoneIndex + 1} node ${(save?.nodeIndex ?? 0) + 1}${save?.endless ? ' endless depth ' + save.depth : ''} turn ${s.turn} objective ${s.objective?.type}` : '');
      const sig = describe() + (s ? [s.turn, s.phase, s.winner, s.units.map((u) => u.x + '.' + u.y + '.' + u.hp + u.acted).join()].join() : '') + JSON.stringify(save ?? {});
      idle = sig === lastSig ? idle + 1 : 0; lastSig = sig;
      if (TRACE && step % 100 === 0) console.log(step, context, describe().slice(0, 160));
      if (idle > 40) { report('stall', 'game stops responding: ' + describe() + (s ? ` phase=${s.phase} winner=${s.winner}` : '')); stats.stopped = context; break; }

      const skip = byText(/^건너뛰기$/);
      if (skip) { if (chance(0.5)) press(skip); else { for (let i = 0; i < 30 && skip.parentNode; i++) { key('Enter'); advance(200); } } advance(100); continue; }
      if (byText(/^새 게임$/)) { press(byText(/^새 게임$/)); continue; }
      const toEndless = byText(/^무한 회랑$/);
      if (toEndless) { stats.ending = true; press(toEndless); continue; }
      const retry = byText(/^다시 도전$/);
      if (retry) { stats.defeats++; press(stats.defeats % 2 ? retry : byText(/^월드맵$/)); continue; }
      const toWorld = byText(/^월드맵$/);
      if (toWorld) { press(toWorld); continue; }
      const top = overlays().filter((o) => o.style.position === 'fixed' && clickables(o).length && (o.style.inset === '0' || /position:fixed|inset/.test(o.style.cssText ?? '') || o.style.zIndex >= 20)).at(-1);
      const inBattle = s && s !== null && hud.children.length > 0;
      if (top && !/파티 관리/.test(top.textContent)) { press(oneOf(clickables(top))); advance(200); continue; }
      const party = body.children.find((c) => c.tagName === 'BUTTON' && c.textContent === '파티 관리');
      if (inBattle) {
        if (!s.objective) report('invariant', 'battle has no objective (state.objective is never set)');
        if (s !== seenState) { seenState = s; rounds = 0; forced = false; stats.battles.push(`${s.zoneIndex + 1}-${(save?.nodeIndex ?? 0) + 1}:${s.objective?.type}`); }
        if (s.winner) { advance(1000); continue; }
        if (AUTO && hudBtn('auto') && !byText(/^자동 전투 끄기$/)) { press(hudBtn('auto')); continue; }
        // 자동 전투 중에는 지켜보기만 한다
        if (byText(/^자동 전투 끄기$/)) {
          if (s.turn > 80) { report('stall', 'auto battle never ends: ' + s.objective?.type); stats.stopped = context; break; }
          advance(1000); continue;
        }
        if (s.phase !== 'player') { advance(1000); continue; }
        // 끝까지 가 보는 것이 목적: 아군 체력을 채워 준다 (첫 전투 한 번은 패배 흐름 확인)
        const lose = seed === SEEDS[0] && !lostOnce && stats.battles.length === 2;
        if (lose) { lostOnce = true; loseState = s; for (const u of s.units) if (u.team === 'player') u.hp = 1, u.def = 0; }
        else if (!(seed === SEEDS[0] && lostOnce && stats.defeats === 0 && s === loseState)) for (const u of s.units) if (u.team === 'player' && u.alive) { u.hp = u.maxHp; u.mp = u.maxMp; }
        if (++rounds > 40 && !forced) {
          forced = true;
          report('balance', `battle not finished after 40 turns (${s.objective?.type}); enemies left: ${s.units.filter((u) => u.alive && u.team === 'enemy').map((u) => `${u.classId}@${u.x},${u.y}`).join(' ')}`);
          for (const u of s.units) if (u.team === 'enemy') { u.hp = 1; u.def = 0; }
        }
        if (rounds > 80) { report('stall', 'battle can never be won: ' + s.objective?.type); stats.stopped = context; break; }
        if (lose || chance(FUZZ / 4)) { press(hudBtn('end')); continue; }
        if (chance(FUZZ / 2) && hudBtn('camp')) { press(hudBtn('camp')); continue; }
        for (const u of s.units.filter((x) => x.team === 'player')) {
          if (s.winner || s.phase !== 'player' || byText(/^건너뛰기$/)) break;
          if (u.alive && !u.acted) { actUnit(s, u, R); invariants(s); }
        }
        if (!s.winner && s.phase === 'player' && !byText(/^건너뛰기$/) && s.units.every((u) => u.team !== 'player' || !u.alive || u.acted)) press(hudBtn('end'));
        advance(500);
        continue;
      }
      // 월드맵
      if (party && shown(party) && partyOpened < 4 && save && chance(0.5)) {
        partyOpened++;
        press(party);
        for (let i = 0; i < 6; i++) { const list = buttons().filter((b) => b !== party && !/닫기|✕|^×/.test(b.textContent)); if (list.length) press(oneOf(list)); }
        const back = byText(/뒤로/); if (back) press(back);
        const close = byText(/닫기|✕|^×/);
        if (!close) report('stall', 'party screen has no close button; ' + describe()); else press(close);
        continue;
      }
      if (save) {
        if (save.finished) { if (save.depth >= 6) { stats.endless = save.depth; break; } globalThis.__node = { endless: true }; }
        else globalThis.__node = { zoneIndex: save.zoneIndex, nodeIndex: save.nodeIndex };
      } else globalThis.__node = { zoneIndex: 0, nodeIndex: 0 };
      fire(canvas, 'click'); settle(); advance(300);
    }
    stats.endless = loadSave()?.depth ?? 0;
  } catch (e) { caught(e); stats.stopped = context; }
  await server.close();
  return stats;
}

const log = console.log;
const origWarn = console.warn;
console.error = (...a) => report('console.error', a.map(String).join(' ').slice(0, 200), a.find((x) => x?.stack)?.stack ?? '');
console.warn = (...a) => { if (TRACE) origWarn(...a); };
for (const seed of SEEDS) {
  const st = await playRun(seed);
  log(`seed ${seed}: battles=${st.battles.length} [${[...new Set(st.battles)].join(' ')}] ending=${st.ending} endlessDepth=${st.endless} defeats=${st.defeats}${st.stopped ? ' STOPPED at ' + st.stopped : ''}`);
}
log(`\n${found.size} distinct problem(s)`);
for (const f of found.values()) log(`- [${f.kind}] x${f.count} ${f.msg}\n    at: ${f.context}\n    ${f.where}`);
process.exit([...found.values()].some((f) => f.kind !== 'balance') ? 1 : 0);
