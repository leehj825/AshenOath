// 왼쪽: 지금 월드 모델, 오른쪽: 코드 샘플. 같은 카메라로 나란히 본다. (개발 서버의 /sample.html)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { preloadWorldModel, buildSea } from '../worldModel.js';
import { at } from '../worldModelLayout.js';
import { getIsland } from '../island/index.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 300);
const [tx, tz] = at([288, 785]);
const q = new URLSearchParams(location.search);
const dist = Number(q.get('dist') ?? 31);
camera.position.set(tx, dist * 0.78, tz + dist * 0.64);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(tx, 0.5, tz);
if (q.get('all')) {
  controls.target.set(0, 0, 1);
  camera.position.set(0, 46, 46);
}
if (q.get('focus')) {
  const [fx, fz] = at(q.get('focus').split(',').map(Number));
  controls.target.set(fx, 1, fz);
  camera.position.set(fx, dist * 0.66, fz + dist * 0.75);
}
controls.update();

function scene(withShadow) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x2d4b66);
  const sun = new THREE.DirectionalLight(0xffe2b8, withShadow ? 2.6 : 1.35);
  sun.position.set(-20, 30, 16);
  s.add(sun, sun.target, new THREE.HemisphereLight(0xbcd0ff, 0x6a4a30, withShadow ? 0.9 : 0.4));
  if (withShadow) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, far: 90 });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
  } else s.add(new THREE.AmbientLight(0xdfe6ff, 0.9));
  return s;
}

const before = scene(false);
const after = scene(true);
const model = await preloadWorldModel();
before.add(model.object, buildSea([]));
const island = getIsland();
after.add(island.object);

const single = q.get('view'); // before | after: 한쪽만 크게
if (single) for (const el of document.querySelectorAll('.tag')) el.style.display = 'none';
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  island.update(clock.getDelta());
  renderer.setScissorTest(true);
  const views = single ? [[single === 'before' ? before : after, 0, w]] : [[before, 0, w / 2], [after, w / 2, w / 2]];
  for (const [s, x, vw] of views) {
    camera.aspect = vw / h;
    camera.updateProjectionMatrix();
    renderer.setViewport(x, 0, vw, h);
    renderer.setScissor(x, 0, vw, h);
    renderer.render(s, camera);
  }
  window.done = true;
});
