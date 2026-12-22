// 151q: 17 클래스 모델 프리뷰 — 대기/달리기/공격/피격/쓰러짐 버튼으로 애니메이션 감상.
// 196c: 6인 파티 '인물' 섹션 — 캐릭터별 턴테이블 + 특성 라벨 + 직업 셀렉트(모델 재생성).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LOOKS } from './entities/rig/looks.js';
import { createUnitMesh } from './entities/unitMesh.js';
import { createAnimator } from './core/animator.js';
import { CHARACTERS } from './entities/characters.js';
import { JOBS } from './entities/jobs.js';
import { TRAITS } from './entities/traits.js';

const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0b10);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 5, 8);
camera.lookAt(0, 0, 0);

scene.add(new THREE.HemisphereLight(0x8899bb, 0x223344, 1.0));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(5, 10, 4);
scene.add(sun);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshLambertMaterial({ color: 0x1a1a24 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.target.set(0, 1, 0);

const anim = createAnimator();
const COLS = 6, GAP = 1.6;
const keys = Object.keys(LOOKS);
keys.push('ash_wolf');
const ROWS = Math.ceil(keys.length / COLS);
let running = false;
const entries = [];

const classTurn = new THREE.Group();
scene.add(classTurn);

keys.forEach((k, i) => {
  const col = i % COLS, row = (i / COLS) | 0;
  const m = createUnitMesh({ id: 'p' + i, classId: k, team: 'player' });
  m.position.set((col - (COLS - 1) / 2) * GAP, 0, (row - (ROWS - 1) / 2) * GAP);
  m.userData.base = m.position.clone();
  classTurn.add(m);
  anim.add(m);
  entries.push(m);
});

// 196c: 6인 파티 인물 섹션 — charTurn 그룹에 1열 배치, #cast 패널에서 직업 전환.
const charTurn = new THREE.Group();
charTurn.visible = false;
scene.add(charTurn);
const charModels = new Map();
const charMeshes = [];
const charOrder = Object.values(CHARACTERS).map((c) => c.id);

function disposeMesh(m) {
  m.traverse((o) => {
    if (!o.isMesh) return;
    if (o.geometry) o.geometry.dispose();
    if (Array.isArray(o.material)) o.material.forEach((x) => x.dispose());
    else if (o.material) o.material.dispose();
  });
}

function buildChar(c, jobId, i) {
  const job = JOBS[jobId] || JOBS[c.startJob];
  const m = createUnitMesh({ id: 'char-' + c.id, classId: job.classId, team: 'player', charId: c.id, jobId: job.id });
  m.position.set((i - (charOrder.length - 1) / 2) * 1.7, 0, 0);
  m.userData.base = m.position.clone();
  charTurn.add(m);
  anim.add(m);
  return m;
}

charOrder.forEach((id, i) => {
  const c = CHARACTERS[id];
  const m = buildChar(c, c.startJob, i);
  charModels.set(c.id, m);
  charMeshes[i] = m;
});

function rebuildChar(c, jobId) {
  const idx = charOrder.indexOf(c.id);
  const old = charModels.get(c.id);
  if (old) {
    disposeMesh(old);
    charTurn.remove(old);
  }
  const m = buildChar(c, jobId, idx);
  charModels.set(c.id, m);
  charMeshes[idx] = m;
}

const panel = document.createElement('div');
panel.id = 'cast';
panel.style.cssText = 'position:fixed; top:12px; right:12px; display:none; flex-direction:column; gap:8px; max-height:80vh; overflow:auto; background:rgba(0,0,0,0.45); padding:10px; border-radius:8px; max-width:240px; color:#ddd; font-family:sans-serif;';
document.body.appendChild(panel);

charOrder.forEach((id) => {
  const c = CHARACTERS[id];
  const card = document.createElement('div');
  card.style.cssText = 'border:1px solid #3a3a4a; border-radius:6px; padding:6px 8px; background:#1f1f2a;';

  const title = document.createElement('div');
  title.textContent = c.name + ' (' + c.role + ')';
  title.style.cssText = 'font-size:13px; color:#fff;';

  const sub = document.createElement('div');
  sub.textContent = '특성: ' + (TRAITS[c.traitId]?.name ?? c.traitId);
  sub.style.cssText = 'font-size:11px; color:#9fb; margin-top:2px;';

  const sel = document.createElement('select');
  sel.style.cssText = 'width:100%; margin-top:4px; background:#2c2c3c; color:#ddd; border:1px solid #3a3a4a; border-radius:4px; padding:3px; font-size:12px;';
  Object.values(JOBS).forEach((j) => {
    const opt = document.createElement('option');
    opt.value = j.id;
    opt.textContent = j.name + (j.tier === 'hybrid' ? ' (합성)' : j.tier === 'story' ? ' (스토리)' : '');
    sel.appendChild(opt);
  });
  sel.value = c.startJob;
  sel.onchange = () => rebuildChar(c, sel.value);

  card.appendChild(title);
  card.appendChild(sub);
  card.appendChild(sel);
  panel.appendChild(card);
});

function shown() {
  return charTurn.visible ? charMeshes.filter(Boolean) : entries;
}

function stop() { running = false; shown().forEach((m) => m.position.copy(m.userData.base)); }
document.getElementById('b-idle').onclick = stop;
document.getElementById('b-run').onclick = () => { running = !running; };
document.getElementById('b-attack').onclick = () => shown().forEach((m) => m.userData.rig ? anim.play(m, m.userData.rig.look.attack) : anim.play(m, 'bite'));
document.getElementById('b-hit').onclick = () => shown().forEach((m) => anim.play(m, 'hit'));
document.getElementById('b-die').onclick = () => shown().forEach((m) => anim.play(m, 'die'));

const bChars = document.createElement('button');
bChars.id = 'b-chars';
bChars.textContent = '인물';
document.getElementById('bar').appendChild(bChars);
let showingChars = false;
function setChars(on) {
  showingChars = on;
  charTurn.visible = on;
  classTurn.visible = !on;
  panel.style.display = on ? 'flex' : 'none';
  bChars.classList.toggle('on', on);
}
bChars.onclick = () => setChars(!showingChars);

const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const vis = shown();
  if (running) {
    for (let i = 0; i < vis.length; i++) {
      const m = vis[i];
      const a = clock.elapsedTime * 3 + i;
      m.position.set(m.userData.base.x + Math.cos(a) * 0.35, 0, m.userData.base.z + Math.sin(a) * 0.35);
    }
  }
  anim.update(dt);
  controls.update();
  renderer.render(scene, camera);
}
loop();

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
