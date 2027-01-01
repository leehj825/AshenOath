// 동료/적 리깅 GLB 모델 로드/클론 (three 렌더)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { BONES } from './rig/rig.js';
import { CLIPS, makeWolfPose } from './rig/wolfRig.js';

const HEROES = {
  kailen: { url: new URL('../assets/Kylen_rigged.glb', import.meta.url).href, scale: 1.185, height: 0.886, headY: 0.70 },
  bran: { url: new URL('../assets/Brin_rigged.glb', import.meta.url).href, scale: 1.60, height: 0.714, headY: 0.52 },
  seren: { url: new URL('../assets/Seren_rigged.glb', import.meta.url).href, scale: 0.97, height: 0.967, headY: 0.76 },
  borin: { url: new URL('../assets/Borin_rigged.glb', import.meta.url).href, scale: 1.235, height: 0.745, headY: 0.57 },
  kael: { url: new URL('../assets/Kael_rigged.glb', import.meta.url).href, scale: 1.19, height: 0.808, headY: 0.57 },
  mira: { url: new URL('../assets/Mira_rigged.glb', import.meta.url).href, scale: 1.10, height: 1.000, headY: 0.68 },
  goblin: { url: new URL('../assets/Goblin_rigged.glb', import.meta.url).href, scale: 0.87, height: 0.918, headY: 0.70 },
  goblin_archer: { url: new URL('../assets/GoblinArcher_rigged.glb', import.meta.url).href, scale: 1.09, height: 0.717, headY: 0.52 },
  goblin_shaman: { url: new URL('../assets/GoblinShaman_rigged.glb', import.meta.url).href, scale: 0.86, height: 1.000, headY: 0.68 },
  orc: { url: new URL('../assets/Orc_rigged.glb', import.meta.url).href, scale: 1.52, height: 0.777, headY: 0.64 },
  skeleton: { url: new URL('../assets/Skeleton_rigged.glb', import.meta.url).href, scale: 1.02, height: 1.000, headY: 0.80 },
  necromancer: { url: new URL('../assets/Necromancer_rigged.glb', import.meta.url).href, scale: 1.27, height: 0.869, headY: 0.70 },
  shield_guard: { url: new URL('../assets/ShieldGuard_rigged.glb', import.meta.url).href, scale: 1.69, height: 0.651, headY: 0.52 },
  ash_priest: { url: new URL('../assets/AshPriest_rigged.glb', import.meta.url).href, scale: 1.43, height: 0.785, headY: 0.58 },
  ogre: { url: new URL('../assets/Ogre_rigged.glb', import.meta.url).href, scale: 2.45, height: 0.673, headY: 0.58, tint: 0xd6bcd0 },
  ash_knight: { url: new URL('../assets/Kaspar_rigged.glb', import.meta.url).href, scale: 1.77, height: 0.756, headY: 0.65, glow: 0.45 },
  ash_lord: { url: new URL('../assets/AshLord_rigged.glb', import.meta.url).href, scale: 1.38, height: 1.000, headY: 0.68 },
  fallen_seren: { url: new URL('../assets/FallenSeren_rigged.glb', import.meta.url).href, scale: 0.97, height: 0.975, headY: 0.76 },
  refugee: { url: new URL('../assets/Refugee_rigged.glb', import.meta.url).href, scale: 1.03, height: 0.760, headY: 0.62 },
  hunter: { url: new URL('../assets/Hunter_rigged.glb', import.meta.url).href, scale: 1.60, height: 0.674, headY: 0.58 },
};

const WOLF_URL = new URL('../assets/Wolf_rigged.glb', import.meta.url).href;

let heroPromise = null;
const heroGltfs = {};
let wolfGltf = null;

function toStandard(m, def) {
  const map = m?.map ?? null;
  return new THREE.MeshStandardMaterial({ map, color: def.tint ?? 0xffffff, emissive: def.tint ?? 0xffffff, emissiveMap: map, emissiveIntensity: def.glow ?? 0.28 });
}

export function preloadHeroModels() {
  if (heroPromise) return heroPromise;
  const wolfLoad = new Promise((resolve) => {
    new GLTFLoader().load(
      WOLF_URL,
      (gltf) => { wolfGltf = gltf; resolve(); },
      undefined,
      (err) => { console.warn('hero model load failed', 'wolf', err); resolve(); },
    );
  });
  heroPromise = Promise.all([...Object.entries(HEROES).map(([id, def]) => new Promise((resolve) => {
    new GLTFLoader().load(
      def.url,
      (gltf) => { heroGltfs[id] = gltf; resolve(); },
      undefined,
      (err) => { console.warn('hero model load failed', id, err); resolve(); },
    );
  })), wolfLoad]);
  return heroPromise;
}

// 긴 무기와 매다는 물건은 손목이 돌아가도 세워 든다 (몸통이 기울면 같이 기운다)
const UPRIGHT = ['staff', 'scythe', 'spear', 'bow', 'lantern', 'censer'];
const POLES = ['staff', 'scythe', 'spear', 'bow'];

function keepUpright(root, torso, weapon) {
  const rest = weapon.quaternion.clone();
  const up = new THREE.Vector3(), fwd = new THREE.Vector3(), side = new THREE.Vector3();
  const pos = new THREE.Vector3(), scale = new THREE.Vector3(), parentQ = new THREE.Quaternion();
  const basis = new THREE.Matrix4(), world = new THREE.Quaternion();
  const rootUp = new THREE.Vector3();
  const update = weapon.updateMatrixWorld;
  weapon.updateMatrixWorld = function (force) {
    up.setFromMatrixColumn(torso.matrixWorld, 1).normalize();
    rootUp.setFromMatrixColumn(root.matrixWorld, 1).normalize();
    const lean = THREE.MathUtils.clamp((0.75 - up.dot(rootUp)) / 0.5, 0.2, 1); // 조금 숙이면 거의 수직, 쓰러지면 같이 눕는다
    up.multiplyScalar(lean).addScaledVector(rootUp, 1 - lean).normalize();
    fwd.setFromMatrixColumn(root.matrixWorld, 2).normalize();
    fwd.addScaledVector(up, -fwd.dot(up));
    if (fwd.lengthSq() < 1e-4) fwd.setFromMatrixColumn(root.matrixWorld, 1).negate().addScaledVector(up, -up.dot(fwd));
    fwd.normalize();
    side.crossVectors(up, fwd);
    world.setFromRotationMatrix(basis.makeBasis(side, up, fwd));
    this.parent.matrixWorld.decompose(pos, parentQ, scale);
    this.quaternion.copy(parentQ.invert()).multiply(world).multiply(rest);
    update.call(this, force);
  };
}

// 긴 무기를 든 팔은 옆으로 조금 벌리고 팔꿈치를 앞으로 굽혀, 자루와 나란하지 않게 손으로 쥔다
function holdPole(root, torso, weapon) {
  const wrist = weapon.parent, elbow = wrist.parent, shoulder = elbow.parent;
  const sign = shoulder.position.x > 0 ? 1 : -1;
  const up = new THREE.Vector3(), fwd = new THREE.Vector3(), out = new THREE.Vector3(), now = new THREE.Vector3(), want = new THREE.Vector3();
  const pos = new THREE.Vector3(), scale = new THREE.Vector3(), parentQ = new THREE.Quaternion(), delta = new THREE.Quaternion();
  const aim = (bone, child, fix) => {
    const update = bone.updateMatrixWorld;
    bone.updateMatrixWorld = function (force) {
      this.parent.matrixWorld.decompose(pos, parentQ, scale);
      up.setFromMatrixColumn(torso.matrixWorld, 1).normalize();
      out.setFromMatrixColumn(torso.matrixWorld, 0).normalize().multiplyScalar(sign);
      fwd.setFromMatrixColumn(root.matrixWorld, 2).normalize();
      fwd.addScaledVector(up, -fwd.dot(up)).normalize();
      now.copy(child.position).normalize().applyQuaternion(this.quaternion).applyQuaternion(parentQ);
      want.copy(now);
      fix();
      delta.setFromUnitVectors(now, want.normalize());
      this.quaternion.premultiply(parentQ).premultiply(delta).premultiply(parentQ.invert());
      update.call(this, force);
    };
  };
  // 위팔: 몸 바깥쪽으로 벌려 자루가 얼굴을 가리지 않게 한다
  aim(shoulder, elbow, () => { want.addScaledVector(out, Math.max(0, 0.5 - want.dot(out))); });
  // 아래팔: 수직(자루와 나란함)에 가까우면 앞으로 굽힌다
  aim(elbow, wrist, () => {
    const c = now.dot(up), t = THREE.MathUtils.clamp((Math.abs(c) - 0.25) / 0.35, 0, 1);
    const keep = THREE.MathUtils.clamp(c, -0.25, 0.25);
    want.addScaledVector(up, -c);
    want.addScaledVector(fwd, t * Math.max(0, 0.7 - want.dot(fwd)));
    want.addScaledVector(out, t * Math.max(0, 0.25 - want.dot(out)));
    want.normalize().multiplyScalar(Math.sqrt(1 - keep * keep)).addScaledVector(up, keep);
  });
}

export function createHeroFigure(charId) {
  const def = HEROES[charId];
  const gltf = def && heroGltfs[charId];
  if (!def || !gltf) return null;
  const root = clone(gltf.scene);
  root.scale.setScalar(def.scale);
  const j = {};
  for (const name of BONES) j[name] = root.getObjectByName(name);
  const hips = j.hips;
  const hipsRest = hips.position.y;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    o.material = Array.isArray(o.material) ? o.material.map((m) => toStandard(m, def)) : toStandard(o.material, def);
  });
  for (const name of UPRIGHT) {
    const weapon = root.getObjectByName(name);
    if (!weapon || !j.torso) continue;
    keepUpright(root, j.torso, weapon);
    if (POLES.includes(name)) holdPole(root, j.torso, weapon);
  }
  return { root, j, hips, hipsRest, dims: {}, headTop: def.height, headY: def.headY };
}

export function createWolfModel() {
  if (!wolfGltf) return null;
  const root = clone(wolfGltf.scene);
  const parts = {};
  for (const name of ['body', 'chest', 'head', 'jaw', 'tail', 'legFL', 'legFR', 'legBL', 'legBR']) {
    const bone = root.getObjectByName(name);
    if (!bone) continue;
    parts[name] = bone;
    bone.userData.rest = { px: bone.position.x, py: bone.position.y, pz: bone.position.z, rx: 0, ry: 0, rz: 0 };
  }
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    o.material = Array.isArray(o.material) ? o.material.map((m) => toStandard(m, {})) : toStandard(o.material, {});
  });
  return { root, parts, clips: CLIPS, pose: makeWolfPose(root, parts) };
}
