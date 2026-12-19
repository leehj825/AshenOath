// 로우폴리 유닛 메쉬 생성/배치/상태 (three 렌더)
import * as THREE from 'three';
import { tileToWorld } from '../map/grid.js';
import { tileTopY } from '../map/mapRenderer.js';
import { CONFIG } from '../config.js';
import { add, addTeamRing, cone, cylinder, box, sphere, torus, shade } from './unitParts.js';
import { PARTY_BUILDS } from './modelsParty.js';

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

// 공통 몸통 + 머리 (모든 클래스 기반)
function core(g, c) {
  add(g, cylinder(0.24, 0.28, 0.6, 6), c, 0, 0.35, 0);
  add(g, sphere(0.18, 0), shade(c, 1.08), 0, 0.78, 0);
}

const D = 0.5; // weapon/prop 주 색상 어둡게
function B(c) {
  return { c, d: shade(c, D), l: shade(c, 1.25) };
}

const BUILDS = {
  warrior(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.05, 0.6, 4), p.l, 0.32, 0.5, 0.06, 0, 0, 0.25);
    add(g, cylinder(0.1, 0.1, 0.1, 6), p.d, 0.32, 0.22, 0.06);
    add(g, cone(0.2, 0.16, 6), p.d, 0, 0.96, 0);
  },
  dwarf(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.2, 0.26, 4), p.l, 0.34, 0.55, 0, 0, 0, -0.5);
    add(g, cylinder(0.03, 0.03, 0.6, 5), p.d, 0.3, 0.45, 0, 0, 0, -0.5);
    add(g, box(0.3, 0.34, 0.08), p.d, 0, 0.3, 0.28);
  },
  archer(g, c) {
    const p = B(c);
    core(g, c);
    add(g, torus(0.26, 0.03, 6, 12, Math.PI), p.l, 0.3, 0.55, 0.1, 0, 0, 0.2);
    add(g, cone(0.03, 0.4, 4), p.d, 0.3, 0.55, 0.1, 0, 0, Math.PI / 2);
  },
  mage(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cylinder(0.03, 0.03, 1.0, 6), p.d, 0.3, 0.5, 0.05);
    add(g, sphere(0.1, 0), p.l, 0.3, 1.0, 0.05);
    add(g, cone(0.2, 0.3, 6), p.c, 0, 0.86, 0);
  },
  cleric(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cylinder(0.03, 0.03, 0.9, 6), p.d, 0.3, 0.5, 0.05);
    add(g, torus(0.13, 0.03, 6, 12), p.l, 0, 1.06, 0, -Math.PI / 2);
    add(g, box(0.05, 0.22, 0.05), p.l, 0.3, 0.98, 0.05);
  },
  rogue(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.03, 0.3, 4), p.l, 0.28, 0.5, 0.1, 0, 0, 0.4);
    add(g, cone(0.03, 0.3, 4), p.l, -0.28, 0.5, 0.1, 0, 0, -0.4);
    add(g, cone(0.18, 0.18, 4), p.d, 0, 0.95, 0, 0, 0, 0);
  },
  goblin(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.08, 0.16, 3), p.l, 0.12, 0.82, 0.12, 0, 0, 0.4);
    add(g, cone(0.08, 0.16, 3), p.l, -0.12, 0.82, 0.12, 0, 0, -0.4);
    add(g, cylinder(0.06, 0.08, 0.4, 5), p.d, 0.3, 0.45, 0.1, 0, 0, 0.3);
  },
  orc(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.05, 0.12, 4), p.l, 0.08, 0.7, 0.18, 0, 0, 1.2);
    add(g, cone(0.05, 0.12, 4), p.l, -0.08, 0.7, 0.18, 0, 0, -1.2);
    add(g, cylinder(0.07, 0.09, 0.5, 6), p.d, 0.32, 0.5, 0.05, 0, 0, 0.3);
    add(g, sphere(0.12, 0), p.d, 0.32, 0.78, 0.05);
  },
  goblin_archer(g, c) {
    const p = B(c);
    core(g, c);
    add(g, torus(0.22, 0.03, 6, 12, Math.PI), p.l, 0.3, 0.55, 0.1, 0, 0, 0.2);
    add(g, cone(0.08, 0.14, 3), p.d, 0.1, 0.8, 0.1, 0, 0, 0.4);
  },
  goblin_shaman(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.24, 0.34, 6), p.d, 0, 0.92, 0);
    add(g, cylinder(0.02, 0.02, 0.7, 5), p.l, 0.3, 0.5, 0.05);
    add(g, sphere(0.08, 0), p.l, 0.3, 0.85, 0.05);
  },
  ogre(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cylinder(0.08, 0.1, 0.6, 6), p.d, 0.34, 0.5, 0.05, 0, 0, 0.25);
    add(g, sphere(0.16, 0), p.d, 0.34, 0.85, 0.05);
    add(g, cone(0.1, 0.2, 5), p.l, 0, 0.96, 0);
  },
  ash_knight(g, c) {
    const p = B(c);
    core(g, c);
    add(g, box(0.36, 0.5, 0.1), p.d, 0, 0.4, 0.26);
    add(g, cone(0.05, 0.8, 4), p.l, 0.34, 0.6, 0.1, 0, 0, 0.15);
    add(g, cone(0.2, 0.2, 4), p.d, 0, 0.98, 0);
  },
  ash_lord(g, c) {
    const p = B(c);
    core(g, c);
    add(g, box(0.4, 0.7, 0.06), p.d, 0, 0.45, -0.2);
    add(g, cone(0.22, 0.28, 5), p.l, 0, 1.0, 0);
    add(g, cone(0.04, 0.3, 4), p.l, 0.26, 0.5, 0.12, 0, 0, 0.3);
  },
  ash_wolf(g, c) {
    add(g, box(0.26, 0.3, 0.6), c, 0, 0.28, 0);
    add(g, cone(0.1, 0.3, 4), shade(c, 1.1), 0, 0.34, 0.4, Math.PI / 2, 0, 0);
    add(g, cone(0.07, 0.16, 3), shade(c, 0.5), 0.08, 0.5, 0.05, 0, 0, 0.3);
    add(g, cone(0.07, 0.16, 3), shade(c, 0.5), -0.08, 0.5, 0.05, 0, 0, -0.3);
  },
  shield_guard(g, c) {
    const p = B(c);
    core(g, c);
    add(g, box(0.3, 0.5, 0.08), p.d, -0.3, 0.5, 0.18);
    add(g, cylinder(0.03, 0.03, 0.9, 5), p.l, 0.3, 0.6, 0.05);
    add(g, cone(0.05, 0.18, 4), p.l, 0.3, 1.08, 0.05);
  },
  necromancer(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.24, 0.4, 6), p.d, 0, 0.98, 0);
    add(g, cylinder(0.03, 0.03, 0.8, 5), p.l, 0.3, 0.5, 0.05);
    add(g, cone(0.14, 0.2, 4), p.l, 0.3, 0.9, 0.05, 0, 0, 0.7);
  },
  skeleton(g, c) {
    const p = B(c);
    core(g, c);
    add(g, sphere(0.18, 0), p.l, 0, 0.82, 0);
    add(g, cone(0.04, 0.6, 4), p.l, 0.3, 0.5, 0.08, 0, 0, 0.2);
  },
  ash_priest(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.24, 0.4, 6), p.d, 0, 0.98, 0);
    add(g, cylinder(0.03, 0.03, 0.8, 5), p.l, 0.3, 0.5, 0.05);
    add(g, torus(0.1, 0.025, 6, 12), p.l, 0.3, 0.9, 0.05, 0, 0, 0.4);
  },
};

Object.assign(BUILDS, PARTY_BUILDS);

function defaultBuilder(g, c) {
  core(g, c);
}

export function createUnitMesh(unit) {
  const group = new THREE.Group();
  const color = CLASS_COLORS[unit.classId] ?? 0xcccccc;

  (BUILDS[unit.classId] ?? defaultBuilder)(group, color);
  addTeamRing(group, unit.team);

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
