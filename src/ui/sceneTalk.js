// 전장 위 3D 유닛을 카메라로 비추며 말풍선으로 대사를 보여주는 씬 토크 UI
import { CHARACTERS } from '../entities/characters.js';
import { CONFIG } from '../config.js';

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
  let beginCalled = false;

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
  const finish = () => {
    if (finished) return;
    finished = true;
    stopHop();
    if (beginCalled && restore) { try { restore(); } catch { /* ignore */ } }
    if (keydown) { window.removeEventListener('keydown', keydown); keydown = null; }
    if (overlay) { overlay.remove(); overlay = null; }
    done();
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
    }
    if (mesh) {
      if (!beginCalled) {
        const begin = typeof hooks.begin === 'function' ? hooks.begin : null;
        if (begin) { begin(); beginCalled = true; }
      }
      if (focus) focus(Math.round(mesh.position.x / CONFIG.TILE), Math.round(mesh.position.z / CONFIG.TILE));
      startHop(mesh);
    }
  };
  const advance = () => {
    if (finished) return;
    i++;
    if (i >= lines.length) finish();
    else showLine();
  };
  bubble.addEventListener('click', (e) => { if (e.target !== skip) advance(); });
  skip.addEventListener('click', finish);
  keydown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); advance(); }
  };
  window.addEventListener('keydown', keydown);
  showLine();
}

export default showSceneTalk;
