// 전장 위 3D 유닛을 카메라로 비추며 말풍선으로 대사를 보여주는 씬 토크 UI
import * as THREE from 'three';
import { CHARACTERS } from '../entities/characters.js';
import { CONFIG } from '../config.js';
import { getTile, neighbors4, tileToWorld } from '../map/grid.js';
import { tileTopY } from '../map/mapRenderer.js';
import { conversationFacing, angleTo, turnStep } from './talkFacing.js';

const COLORS = {
  '카일런': '#c0392b', '브란': '#7f8c8d', '세렌': '#e0c04a',
  '보린': '#2e86c1', '카엘': '#27ae60', '미라': '#8e44ad',
  '내레이션': '#9a9a9a', '도만': '#8a2a2a', '마사': '#8a2a2a', '그렌': '#8a2a2a', '카스파르': '#8a2a2a', '하이른': '#8a2a2a', '리나': '#b5651d',
};
const NAME_TO_ID = {};
for (const c of Object.values(CHARACTERS)) NAME_TO_ID[c.name] = c.id;

let overlay = null;
let keydown = null;
let hop = null; // { mesh, baseY, raf }

export function isSceneTalkOpen() { return overlay !== null; }

function stopHop() {
  if (!hop) return;
  cancelAnimationFrame(hop.raf);
  if (hop.mesh) hop.mesh.position.y = hop.baseY;
  hop = null;
}

function startHop(mesh) {
  stopHop();
  if (!mesh) return;
  const state = { mesh, baseY: mesh.position.y, raf: 0 };
  hop = state;
  const t0 = performance.now();
  const dur = 350;
  const step = (now) => {
    if (hop !== state) return;
    const t = Math.min(1, (now - t0) / dur);
    mesh.position.y = state.baseY + Math.sin(t * Math.PI) * 0.25;
    if (t < 1) state.raf = requestAnimationFrame(step);
    else { mesh.position.y = state.baseY; hop = null; }
  };
  state.raf = requestAnimationFrame(step);
}

export function showSceneTalk(lines, onDone, hooks = {}) {
  const done = typeof onDone === 'function' ? onDone : () => {};
  if (!Array.isArray(lines) || lines.length === 0) { done(); return; }
  if (overlay) { done(); return; }
  const findMesh = typeof hooks.findMesh === 'function' ? hooks.findMesh : null;
  const focus = typeof hooks.focus === 'function' ? hooks.focus : null;
  const restore = typeof hooks.restore === 'function' ? hooks.restore : null;
  const spawnActor = typeof hooks.spawnActor === 'function' ? hooks.spawnActor : null;
  const occupied = typeof hooks.occupied === 'function' ? hooks.occupied : () => false;
  const grid = hooks.grid || null;
  const anchorHint = typeof hooks.anchorHint === 'function' ? hooks.anchorHint : null;
  let beginCalled = false;
  const actors = new Map(); // speaker -> { group, dispose, tile, walking, raf, faceObj }
  let lastTarget = null; // { obj, record? }
  const WALK_SPEED = 3 * CONFIG.TILE;
  const EXIT_WAIT_MS = 3000;

  const TURN_SPEED = 9; // 라디안/초
  const turning = new Map(); // obj -> 목표 각도
  const facedBefore = new Map(); // obj -> 대화 전 각도 (끝나면 되돌린다)
  let turnRaf = 0;
  let turnLast = 0;
  const turnLoop = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - turnLast) / 1000));
    turnLast = now;
    for (const [obj, angle] of turning) if (turnStep(obj, angle, TURN_SPEED * dt)) turning.delete(obj);
    turnRaf = turning.size ? requestAnimationFrame(turnLoop) : 0;
  };
  const turnTo = (obj, targetObj) => {
    if (!obj || !targetObj || obj === targetObj) return;
    if (!facedBefore.has(obj)) facedBefore.set(obj, obj.rotation.y);
    turning.set(obj, angleTo(obj, targetObj));
    if (!turnRaf) { turnLast = performance.now(); turnRaf = requestAnimationFrame(turnLoop); }
  };
  const restoreFacing = () => {
    cancelAnimationFrame(turnRaf);
    turnRaf = 0;
    turning.clear();
    for (const [obj, angle] of facedBefore) obj.rotation.y = angle;
    facedBefore.clear();
  };
  // 장면에 서 있는 모델: 전투 중인 유닛이거나 이 대화에 불려온 인물
  const objOf = (speaker) => {
    if (!speaker || speaker === '내레이션') return null;
    const charId = NAME_TO_ID[speaker];
    let mesh = null;
    if (findMesh) mesh = (charId ? findMesh(charId) : null) ?? findMesh(speaker);
    if (mesh && mesh.visible === false) mesh = null; // 쓰러졌거나 숨겨진 유닛
    const rec = actors.get(speaker);
    return mesh || (rec && !rec.walking ? rec.group : null);
  };
  const tileWorldPos = (tile) => {
    const t = getTile(grid, tile.x, tile.y);
    const w = tileToWorld(tile.x, tile.y, t ? t.h : 0);
    return new THREE.Vector3(w.x, t ? tileTopY(t) : w.y, w.z);
  };
  const anchorTile = () => {
    if (lastTarget?.record?.tile) return lastTarget.record.tile;
    const obj = lastTarget?.obj;
    if (obj) {
      return {
        x: Math.max(0, Math.min(grid.w - 1, Math.round(obj.position.x / CONFIG.TILE))),
        y: Math.max(0, Math.min(grid.h - 1, Math.round(obj.position.z / CONFIG.TILE))),
      };
    }
    return { x: Math.floor(grid.w / 2), y: Math.floor(grid.h / 2) };
  };
  const clampTile = (p) => ({
    x: Math.max(0, Math.min(grid.w - 1, Math.round(p.x))),
    y: Math.max(0, Math.min(grid.h - 1, Math.round(p.y))),
  });
  // 직전 화자가 없으면 같은 편의 가까운 유닛 근처에 선다
  const anchorFor = (speaker) => {
    if (lastTarget) return anchorTile();
    if (anchorHint) {
      try { const p = anchorHint(speaker); if (p) return clampTile(p); } catch { /* ignore */ }
    }
    return anchorTile();
  };
  // 두 타일 사이 직선 경로가 막혀 있지 않은지 확인
  const lineClear = (a, b) => {
    const n = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
    let prev = getTile(grid, a.x, a.y);
    for (let s = 1; s <= n; s++) {
      const x = Math.round(a.x + ((b.x - a.x) * s) / n);
      const y = Math.round(a.y + ((b.y - a.y) * s) / n);
      const t = getTile(grid, x, y);
      if (!t || t.blocked) return false;
      if (prev && Math.abs((t.h ?? 0) - (prev.h ?? 0)) > 1) return false;
      prev = t;
    }
    return true;
  };
  const tileFree = (x, y) => {
    const t = getTile(grid, x, y);
    if (!t || t.blocked || occupied(x, y)) return false;
    for (const r of actors.values()) if (r.tile && r.tile.x === x && r.tile.y === y) return false;
    return true;
  };
  const pickToTile = (anchor) => {
    for (let r = 1; r <= 3; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dy = -r; dy <= r; dy++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          if (tileFree(anchor.x + dx, anchor.y + dy)) return { x: anchor.x + dx, y: anchor.y + dy };
        }
      }
    }
    return anchor;
  };
  // 가장자리 중 가깝고 직선 경로가 막히지 않은 칸 (없으면 가장 가까운 칸)
  const nearestEdgeTile = (toTile) => {
    const cands = [];
    for (let x = 0; x < grid.w; x++) { cands.push({ x, y: 0 }, { x, y: grid.h - 1 }); }
    for (let y = 1; y < grid.h - 1; y++) { cands.push({ x: 0, y }, { x: grid.w - 1, y }); }
    const dist = (c) => Math.abs(c.x - toTile.x) + Math.abs(c.y - toTile.y);
    const ok = cands.filter((c) => { const t = getTile(grid, c.x, c.y); return t && !t.blocked; });
    const pool = ok.length ? ok : cands;
    pool.sort((p, q) => dist(p) - dist(q));
    // 걸어 들어오는 모습이 보이도록 되도록 4칸 이상 떨어진 가장자리를 쓴다
    const far = pool.filter((c) => dist(c) >= 4);
    return far.find((c) => lineClear(c, toTile)) || pool.find((c) => lineClear(c, toTile)) || far[0] || pool[0];
  };
  const groundY = (x, z) => {
    const t = getTile(grid, Math.round(x / CONFIG.TILE), Math.round(z / CONFIG.TILE));
    return t ? tileTopY(t) : null;
  };
  const stopActor = (rec) => { cancelAnimationFrame(rec.raf); rec.walking = false; };
  const moveActor = (rec, toTile, onArrive) => {
    stopActor(rec);
    rec.walking = true;
    turning.delete(rec.group);
    const group = rec.group;
    const to = tileWorldPos(toTile);
    let last = performance.now();
    const step = (now) => {
      if (!rec.walking) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dx = to.x - group.position.x, dz = to.z - group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.001) group.rotation.y = Math.atan2(dx, dz);
      if (dist <= Math.max(0.001, WALK_SPEED * dt)) {
        group.position.set(to.x, to.y, to.z);
        rec.walking = false;
        if (onArrive) onArrive();
        return;
      }
      group.position.x += (dx / dist) * WALK_SPEED * dt;
      group.position.z += (dz / dist) * WALK_SPEED * dt;
      const gy = groundY(group.position.x, group.position.z);
      if (gy !== null) group.position.y = gy;
      rec.raf = requestAnimationFrame(step);
    };
    rec.raf = requestAnimationFrame(step);
  };
  const ensureActor = (speaker) => {
    const have = actors.get(speaker);
    if (have) return have;
    if (!spawnActor || !grid) return null;
    let made = null;
    try { made = spawnActor(speaker); } catch { made = null; }
    if (!made || !made.group) return null;
    // 쓰러진 인물은 쓰러진 자리에 바로 나타난다
    const spot = typeof hooks.spot === 'function' ? hooks.spot(speaker) : null;
    const toTile = spot ? (tileFree(spot.x, spot.y) ? spot : pickToTile(spot)) : pickToTile(anchorFor(speaker));
    const fromTile = spot ? toTile : nearestEdgeTile(toTile);
    const rec = { group: made.group, dispose: made.dispose, tile: toTile, walking: false, raf: 0, faceObj: lastTarget?.obj ?? null };
    actors.set(speaker, rec);
    const from = tileWorldPos(fromTile);
    rec.group.position.set(from.x, from.y, from.z);
    if (!spot) moveActor(rec, toTile, () => { if (rec.faceObj) turnTo(rec.group, rec.faceObj); });
    return rec;
  };
  const disposeActors = () => {
    for (const rec of actors.values()) {
      stopActor(rec);
      try { rec.dispose?.(); } catch { /* ignore */ }
    }
    actors.clear();
  };

  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;';
  const bubble = document.createElement('div');
  bubble.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);bottom:12px;width:min(440px,86vw);pointer-events:auto;background:rgba(10,10,16,.88);color:#eee;padding:8px 12px;border-radius:8px;border:1px solid #555;font-size:14px;line-height:1.45;box-sizing:border-box;';
  const plate = document.createElement('div');
  plate.style.cssText = 'font-weight:700;margin-bottom:2px;';
  const textEl = document.createElement('div');
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-top:4px;';
  const marker = document.createElement('span');
  marker.textContent = '▼';
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.textContent = '건너뛰기';
  skip.style.cssText = 'background:#333;color:#eee;border:1px solid #777;border-radius:4px;padding:2px 8px;cursor:pointer;font-size:12px;';
  row.append(marker, skip);
  bubble.append(plate, textEl, row);
  root.appendChild(bubble);
  document.body.appendChild(root);
  overlay = root;

  let i = 0;
  let finished = false;
  const closeOverlay = () => {
    if (overlay) { overlay.remove(); overlay = null; }
    done();
  };
  const finish = (immediate = false) => {
    if (finished) return;
    finished = true;
    stopHop();
    restoreFacing();
    if (beginCalled && restore) { try { restore(); } catch { /* ignore */ } }
    if (keydown) { window.removeEventListener('keydown', keydown); keydown = null; }
    if (immediate || hooks.instantExit || actors.size === 0) { disposeActors(); closeOverlay(); return; }
    // 대화는 바로 닫고, 등장했던 인물은 가장자리로 걸어 나간 뒤 사라진다 (최대 EXIT_WAIT_MS, 입력은 막지 않음)
    closeOverlay();
    let pending = actors.size;
    let closed = false;
    const end = () => { if (closed) return; closed = true; clearTimeout(timer); disposeActors(); };
    const timer = setTimeout(end, EXIT_WAIT_MS);
    for (const rec of actors.values()) {
      moveActor(rec, nearestEdgeTile(rec.tile), () => { if (--pending <= 0) end(); });
    }
  };
  const showLine = () => {
    const line = lines[i] || {};
    const speaker = line.speaker || '';
    plate.textContent = speaker;
    plate.style.color = COLORS[speaker] || '#eee';
    textEl.textContent = line.text || '';
    let mesh = actors.has(speaker) ? null : objOf(speaker);
    let rec = null;
    if (!mesh && speaker && speaker !== '내레이션') rec = ensureActor(speaker);
    const obj = mesh || rec?.group || null;
    if (!obj) return;
    if (!beginCalled) {
      const begin = typeof hooks.begin === 'function' ? hooks.begin : null;
      if (begin) { begin(); beginCalled = true; }
    }
    lastTarget = { obj, record: rec };
    if (focus) {
      if (rec) focus(rec.tile.x, rec.tile.y);
      else focus(Math.round(obj.position.x / CONFIG.TILE), Math.round(obj.position.z / CONFIG.TILE));
    }
    if (rec?.walking && lastFacingObj(speaker)) rec.faceObj = lastFacingObj(speaker);
    const bystanders = typeof hooks.bystanders === 'function' ? hooks.bystanders() : [];
    for (const pair of conversationFacing(lines, i, objOf, bystanders)) turnTo(pair.obj, pair.target);
    if (!rec?.walking) startHop(obj);
  };
  // 걸어오는 인물이 도착해서 바라볼 상대
  const lastFacingObj = (speaker) => {
    for (const l of [...lines.slice(0, i).reverse(), ...lines.slice(i + 1)]) {
      const o = l.speaker !== speaker ? objOf(l.speaker) : null;
      if (o) return o;
    }
    return null;
  };
  const advance = () => {
    if (finished) return;
    i++;
    if (i >= lines.length) finish();
    else showLine();
  };
  bubble.addEventListener('click', (e) => { if (e.target !== skip) advance(); });
  skip.addEventListener('click', () => finish(true));
  keydown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); advance(); }
  };
  window.addEventListener('keydown', keydown);
  showLine();
}

export default showSceneTalk;
