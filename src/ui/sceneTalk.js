// 전장 위 3D 유닛을 카메라로 비추며 말풍선으로 대사를 보여주는 씬 토크 UI
import * as THREE from 'three';
import { CHARACTERS } from '../entities/characters.js';
import { CONFIG } from '../config.js';
import { getTile, neighbors4, tileToWorld } from '../map/grid.js';
import { tileTopY } from '../map/mapRenderer.js';

const COLORS = {
  '카일런': '#c0392b', '브란': '#7f8c8d', '세렌': '#e0c04a',
  '보린': '#2e86c1', '카엘': '#27ae60', '미라': '#8e44ad',
  '내레이션': '#9a9a9a', '카스파르': '#8a2a2a', '하이른': '#8a2a2a',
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
  let beginCalled = false;
  const actors = new Map(); // speaker -> { group, dispose, tile, walking, raf, faceObj }
  let lastTarget = null; // { obj, record? }
  const WALK_SPEED = 3 * CONFIG.TILE;
  const EXIT_WAIT_MS = 3000;

  const faceToward = (obj, targetObj) => {
    if (!obj || !targetObj || obj === targetObj) return;
    obj.rotation.y = Math.atan2(targetObj.position.x - obj.position.x, targetObj.position.z - obj.position.z);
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
  const nearestEdgeTile = (toTile) => {
    const cands = [
      { x: 0, y: toTile.y }, { x: grid.w - 1, y: toTile.y },
      { x: toTile.x, y: 0 }, { x: toTile.x, y: grid.h - 1 },
    ];
    return cands.reduce((best, c) => {
      const d = Math.abs(c.x - toTile.x) + Math.abs(c.y - toTile.y);
      return d < best.d ? { tile: c, d } : best;
    }, { tile: cands[0], d: Infinity }).tile;
  };
  const stopActor = (rec) => { cancelAnimationFrame(rec.raf); rec.walking = false; };
  const moveActor = (rec, toTile, onArrive) => {
    stopActor(rec);
    rec.walking = true;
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
    const toTile = pickToTile(anchorTile());
    const fromTile = nearestEdgeTile(toTile);
    const rec = { group: made.group, dispose: made.dispose, tile: toTile, walking: false, raf: 0, faceObj: lastTarget?.obj ?? null };
    actors.set(speaker, rec);
    const from = tileWorldPos(fromTile);
    rec.group.position.set(from.x, from.y, from.z);
    moveActor(rec, toTile, () => { if (rec.faceObj) faceToward(rec.group, rec.faceObj); });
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
    if (beginCalled && restore) { try { restore(); } catch { /* ignore */ } }
    if (keydown) { window.removeEventListener('keydown', keydown); keydown = null; }
    if (immediate || actors.size === 0) { disposeActors(); closeOverlay(); return; }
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
    let mesh = null;
    if (findMesh) {
      const charId = NAME_TO_ID[speaker];
      mesh = charId ? findMesh(charId) : null;
      if (!mesh && speaker) mesh = findMesh(speaker);
      if (mesh && mesh.visible === false) mesh = null; // 쓰러졌거나 숨겨진 유닛
    }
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
    if (!rec?.walking) startHop(obj);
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
