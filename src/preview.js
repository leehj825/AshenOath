// 151q: 17 클래스 모델 프리뷰 — 대기/달리기/공격/피격/쓰러짐 버튼으로 애니메이션 감상.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LOOKS } from './entities/rig/looks.js';
import { createUnitMesh } from './entities/unitMesh.js';
import { createAnimator } from './core/animator.js';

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

keys.forEach((k, i) => {
  const col = i % COLS, row = (i / COLS) | 0;
  const m = createUnitMesh({ id: 'p' + i, classId: k, team: 'player' });
  m.position.set((col - (COLS - 1) / 2) * GAP, 0, (row - (ROWS - 1) / 2) * GAP);
  m.userData.base = m.position.clone();
  scene.add(m);
  anim.add(m);
  entries.push(m);
});

function stop() { running = false; entries.forEach((m) => m.position.copy(m.userData.base)); }
document.getElementById('b-idle').onclick = stop;
document.getElementById('b-run').onclick = () => { running = !running; };
document.getElementById('b-attack').onclick = () => entries.forEach((m) => m.userData.rig ? anim.play(m, m.userData.rig.look.attack) : anim.play(m, 'bite'));
document.getElementById('b-hit').onclick = () => entries.forEach((m) => anim.play(m, 'hit'));
document.getElementById('b-die').onclick = () => entries.forEach((m) => anim.play(m, 'die'));

const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (running) {
    for (let i = 0; i < entries.length; i++) {
      const m = entries[i];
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
