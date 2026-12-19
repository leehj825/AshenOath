// 로우폴리 유닛 메쉬 생성/배치/상태 (three 렌더)
import * as THREE from 'three';
import { tileToWorld } from '../map/grid.js';
import { tileTopY } from '../map/mapRenderer.js';
import { CONFIG } from '../config.js';

const CLASS_COLORS = {
  warrior: 0xb04040,
  dwarf: 0x8a6a3a,
  archer: 0x3f9a5a,
  mage: 0x6a4ac0,
  cleric: 0xe8e0c0,
  rogue: 0x404a58,
  goblin: 0x6aa83a,
  orc: 0x4a7a2a,
  goblin_archer: 0x8ab84a,
  goblin_shaman: 0x7a5ac8,
  ogre: 0x7a5a3a,
  ash_knight: 0x55555f,
  ash_lord: 0x2a1a30,
  ash_wolf: 0x6a5a4a,
  shield_guard: 0x8a8a5a,
  necromancer: 0x3a3a5a,
  skeleton: 0xd0c8b8,
  ash_priest: 0xb8a8d0,
};

const CLASS_SIZES = {
  ogre: 1.5,
  ash_knight: 1.4,
  ash_lord: 1.6,
  ash_wolf: 0.9,
  shield_guard: 1.3,
  necromancer: 1.1,
  skeleton: 0.85,
  ash_priest: 1.0,
};

const geoCache = {};
function getGeo(key, factory) {
  if (!geoCache[key]) geoCache[key] = factory();
  return geoCache[key];
}

const matCache = new Map();
function getMat(color) {
  let mat = matCache.get(color);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color, flatShading: true });
    matCache.set(color, mat);
  }
  return mat;
}

export function createUnitMesh(unit) {
  const group = new THREE.Group();
  const color = CLASS_COLORS[unit.classId] ?? 0xcccccc;

  const bodyGeo = getGeo('body', () => new THREE.CylinderGeometry(0.28, 0.32, 0.7, 6));
  const headGeo = getGeo('head', () => new THREE.IcosahedronGeometry(0.2, 0));
  const ringGeo = getGeo('ring', () => new THREE.TorusGeometry(0.38, 0.04, 6, 16));

  const body = new THREE.Mesh(bodyGeo, getMat(color));
  body.position.y = 0.35;
  group.add(body);

  const head = new THREE.Mesh(headGeo, getMat(color));
  head.position.y = 0.85;
  group.add(head);

  const ringColor = unit.team === 'player' ? 0xffd84a : 0xff4a4a;
  const ring = new THREE.Mesh(ringGeo, getMat(ringColor));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  group.add(ring);

  group.userData.unitId = unit.id;
  const baseScale = CLASS_SIZES[unit.classId] ?? 1;
  group.userData.baseScale = baseScale;
  group.scale.setScalar(baseScale);
  return group;
}

export function placeUnitMesh(mesh, grid, unit) {
  const w = tileToWorld(unit.x, unit.y);
  const tile = grid.tiles[unit.y * grid.w + unit.x];
  mesh.position.set(w.x, tileTopY(tile), w.z);
}

export function setUnitMeshState(mesh, unit) {
  mesh.visible = unit.alive;
  const base = mesh.userData.baseScale ?? 1;
  const s = unit.acted ? base * 0.85 : base;
  mesh.scale.set(s, s, s);
}

export function animateAttack(mesh, targetPos, done) {
  const start = mesh.position.clone();
  const dir = new THREE.Vector3().subVectors(targetPos, start);
  const clock = new THREE.Clock();
  const dur = CONFIG.attack.lunge;
  function frame() {
    const t = Math.min(clock.getDelta() / dur, 1);
    const k = Math.sin(t * Math.PI);
    mesh.position.set(start.x + dir.x * k, start.y, start.z + dir.z * k);
    if (t < 1) requestAnimationFrame(frame);
    else done();
  }
  requestAnimationFrame(frame);
}

const HIT_KNOCKBACK = 0.3;

export function animateHit(mesh, fromPos, done) {
  const dur = CONFIG.attack.flash;
  const base = mesh.position.clone();
  const away = new THREE.Vector3().subVectors(base, fromPos).setY(0);
  if (away.lengthSq() === 0) away.set(0, 0, 1);
  away.normalize();
  const white = new THREE.Color(0xffffff);
  const parts = [];
  mesh.children.forEach((c) => {
    if (c.isMesh) {
      parts.push({ mesh: c, original: c.material, color: c.material.color.clone() });
      c.material = c.material.clone();
    }
  });
  const clock = new THREE.Clock();
  function frame() {
    const t = Math.min(clock.getDelta() / dur, 1);
    const k = Math.sin(t * Math.PI);
    parts.forEach((p) => p.mesh.material.color.copy(p.color).lerp(white, k));
    mesh.position.set(
      base.x + away.x * HIT_KNOCKBACK * k,
      base.y,
      base.z + away.z * HIT_KNOCKBACK * k
    );
    if (t < 1) requestAnimationFrame(frame);
    else {
      mesh.position.copy(base);
      parts.forEach((p) => {
        p.mesh.material.dispose();
        p.mesh.material = p.original;
      });
      done();
    }
  }
  requestAnimationFrame(frame);
}

export function animateKO(mesh, done) {
  const dur = CONFIG.attack.ko;
  const parts = [];
  mesh.children.forEach((c) => {
    if (c.isMesh) {
      parts.push({ mesh: c, original: c.material });
      c.material = c.material.clone();
      c.material.transparent = true;
    }
  });
  const clock = new THREE.Clock();
  function frame() {
    const t = Math.min(clock.getDelta() / dur, 1);
    mesh.rotation.x = (Math.PI / 2) * t;
    parts.forEach((p) => {
      p.mesh.material.opacity = 1 - t;
    });
    if (t < 1) requestAnimationFrame(frame);
    else {
      mesh.rotation.x = 0;
      parts.forEach((p) => {
        p.mesh.material.dispose();
        p.mesh.material = p.original;
      });
      mesh.visible = false;
      done();
    }
  }
  requestAnimationFrame(frame);
}
