// 로우폴리 유닛 메쉬 생성/배치/상태 (three 렌더)
// 199b-look-fix verified: per-job 장식 겹침/이중추가 없음
import * as THREE from 'three';
import { tileToWorld } from '../map/grid.js';
import { CONFIG } from '../config.js';
function tileTopY(tile) {
  return tile.h * CONFIG.HEIGHT_STEP + CONFIG.HEIGHT_STEP;
}
import { add, addTeamRing, cone, cylinder, box, sphere, torus, shade, PAL } from './unitParts.js';
import { PARTY_BUILDS } from './modelsParty.js';
import { ENEMY_BUILDS } from './modelsEnemy.js';
import { BOSS_BUILDS } from './modelsBoss.js';
import { MONSTER_BUILDS } from './modelsMonster.js';
import { LOOKS } from './rig/looks.js';
import { buildFigure } from './rig/figure.js';
import { buildWolf } from './rig/wolfRig.js';
import { CHARACTERS } from './characters.js';
import { lookForMember } from './partyLook.js';
import { createHeroFigure, createWolfModel } from './heroModels.js';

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
  necromancer(g, c) {
    const p = B(c);
    core(g, c);
    add(g, cone(0.24, 0.4, 6), p.d, 0, 0.98, 0);
    add(g, cylinder(0.03, 0.03, 0.8, 5), p.l, 0.3, 0.5, 0.05);
    add(g, cone(0.14, 0.2, 4), p.l, 0.3, 0.9, 0.05, 0, 0, 0.7);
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
Object.assign(BUILDS, ENEMY_BUILDS);
Object.assign(BUILDS, BOSS_BUILDS);
// monster models: necromancer, ash_priest
Object.assign(BUILDS, MONSTER_BUILDS);

function defaultBuilder(g, c) {
  core(g, c);
}

function applyAppearance(root, look, appearance) {
  const C = { body: 0x6a7a90, legs: 0x4a3a2a, skin: PAL.skin, shoes: 0x2e241c, hair: PAL.hairBrown, ...(look.colours ?? {}) };
  const remap = new Map([
    [C.skin, appearance.skin],
    [C.hair, appearance.hair],
    [C.body, appearance.accent],
  ]);
  const cloned = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const target = remap.get(o.material.color.getHex());
    if (target === undefined) return;
    let m = cloned.get(o.material);
    if (!m) {
      m = o.material.clone();
      m.color.setHex(target);
      m.emissive.setHex(target);
      cloned.set(o.material, m);
    }
    o.material = m;
  });
}

export function createUnitMesh(unit) {
  const group = new THREE.Group();
  const color = CLASS_COLORS[unit.classId] ?? 0xcccccc;
  const char = CHARACTERS[unit.charId];

  if (unit.classId === 'ash_wolf') {
    const glbWolf = createWolfModel();
    const w = glbWolf ?? buildWolf();
    w.root.scale.setScalar(glbWolf ? 1 : 0.9);
    group.add(w.root);
    group.userData.creature = w;
  } else {
    const hero = createHeroFigure(unit.charId) ?? createHeroFigure(unit.modelId ?? unit.classId);
    if (hero) {
      hero.look = lookForMember(unit) ?? LOOKS[unit.classId] ?? LOOKS.cleric;
      group.add(hero.root);
      group.userData.glb = true;
      group.userData.rig = hero;
      group.userData.ranged = hero.look.attack === 'shoot' || hero.look.attack === 'cast';
    } else {
    const look = LOOKS[unit.classId];
    const lk = lookForMember(unit) ?? look;
    if (look) {
      const f = buildFigure(lk);
      f.look = lk;
      f.root.scale.setScalar(0.7);
      if (char?.appearance) applyAppearance(f.root, look, char.appearance);
      group.add(f.root);
      group.userData.rig = f;
      group.userData.ranged = lk.attack === 'shoot' || lk.attack === 'cast';
      if (unit.branch) {
        const D = f.dims;
        add(f.j.torso, box(0.5, 0.6, 0.05), PAL.gold, 0, D.chest * 0.45, -0.24, 0.18, 0, 0);
        add(f.j.head, torus(D.headR * 0.9, 0.03, 6, 16), PAL.gold, 0, D.neck + D.headR + 0.05, 0, -Math.PI / 2);
      }
      if (unit.charId === 'kailen') {
        // 카일런 전용: 붉은 목도리(흰꼬리 포함) + 헝클어진 머리숱 + 허리 불씨 등롱.
        const D = f.dims;
        const s = D.headR / 0.17, hy = D.neck + D.headR;
        const hairCol = char?.appearance?.hair ?? PAL.hairBrown;
        add(f.j.head, torus(0.09, 0.03, 6, 16), 0xc0392b, 0, D.neck * 0.6, 0, -Math.PI / 2);
        add(f.j.head, box(0.09, 0.3, 0.04), 0xc0392b, 0.06, -0.08, -0.16, 0.3, 0, 0.1);
        add(f.j.head, cone(0.05 * s, 0.12 * s, 5), hairCol, 0.06 * s, hy + 0.16 * s, 0, -0.15, 0, -0.3);
        add(f.j.head, cone(0.045 * s, 0.11 * s, 5), hairCol, -0.07 * s, hy + 0.15 * s, 0, -0.1, 0, 0.35);
        const lx = 0.22, ly = 0.02, lz = 0.16;
        add(f.j.hips, torus(0.055, 0.012, 6, 12), PAL.iron, lx, ly, lz);
        add(f.j.hips, cylinder(0.012, 0.012, 0.08, 5), PAL.iron, lx, ly + 0.09, lz);
        const ember = new THREE.Mesh(sphere(0.05, 1), new THREE.MeshBasicMaterial({ color: 0xffc040 }));
        ember.position.set(lx, ly, lz);
        f.j.hips.add(ember);
      }
      const JD = f.dims;
      switch (unit.jobId) {
        case 'swordmage':
          add(f.j.torso, box(0.46, 0.5, 0.06), 0x3a5ad0, 0, JD.chest * 0.4, 0.26, 0.12, 0, 0);
          add(f.j.hips, box(0.42, 0.08, 0.42), 0x3a5ad0, 0, JD.chest * 0.55, 0, -0.18, 0, 0);
          add(f.j.torso, box(0.06, 0.06, 0.06), 0x88bbff, 0, JD.chest * 0.4, 0.28);
          break;
        case 'poisonhealer':
          add(f.j.hips, box(0.44, 0.08, 0.44), 0x3a8a3a, 0, JD.chest * 0.55, 0);
          add(f.j.hips, box(0.06, 0.06, 0.06), 0x66cc44, 0.12, JD.chest * 0.5, 0.1);
          add(f.j.hips, box(0.06, 0.06, 0.06), 0x66cc44, -0.12, JD.chest * 0.5, 0.1);
          add(f.j.hips, box(0.03, 0.06, 0.03), 0x886633, 0, JD.chest * 0.5, 0.16);
          break;
        case 'shadowarcher':
          add(f.j.head, box(0.24, 0.24, 0.24), 0x2a2a34, 0, JD.neck + JD.headR, 0, 0, 0, 0);
          add(f.j.head, cone(0.16, 0.22, 4), 0x2a2a34, 0, JD.neck + JD.headR + 0.2, 0, 0, 0, 0);
          add(f.j.head, box(0.4, 0.04, 0.4), 0x1a1a22, 0, JD.neck + JD.headR + 0.08, 0);
          break;
        case 'paladin':
          add(f.j.torso, box(0.46, 0.54, 0.05), PAL.white, 0, JD.chest * 0.4, 0.26, 0.12, 0, 0);
          add(f.j.torso, box(0.06, 0.4, 0.06), PAL.gold, 0, JD.chest * 0.4, 0.28, 0, 0, 0);
          add(f.j.head, box(0.42, 0.06, 0.42), PAL.gold, 0, JD.neck + JD.headR + 0.08, 0, -Math.PI / 2, 0, 0);
          break;
        case 'spellsniper':
          add(f.j.head, box(0.2, 0.1, 0.07), PAL.iron, 0, JD.neck + JD.headR * 0.6, JD.headR * 0.5, 0, 0, 0);
          add(f.j.head, box(0.06, 0.06, 0.16), PAL.iron, 0, JD.neck + JD.headR * 0.6, JD.headR * 0.5 + 0.08, 0, 0, 0);
          add(f.j.head, box(0.05, 0.05, 0.05), PAL.gem, 0, JD.neck + JD.headR * 0.6, JD.headR * 0.5 + 0.16);
          break;
        case 'oathguard':
          add(f.j.torso, box(0.44, 0.56, 0.05), PAL.steel, 0, JD.chest * 0.4, -0.28, 0, 0, 0);
          add(f.j.torso, box(0.1, 0.1, 0.06), PAL.gold, 0, JD.chest * 0.4, -0.3, 0, 0, 0);
          add(f.j.torso, box(0.46, 0.06, 0.46), PAL.gold, 0, JD.chest * 0.4, -0.28);
          break;
        case 'ashpriest':
          add(f.j.hips, box(0.4, 0.4, 0.4), 0x8a8a8a, 0, JD.chest * 0.4, 0, 0, 0, 0);
          add(f.j.hips, cone(0.3, 0.4, 6), 0x8a8a8a, 0, JD.chest * 0.4 + 0.3, 0, 0, 0, 0);
          add(f.j.head, box(0.4, 0.05, 0.4), 0x5a5a5a, 0, JD.neck + JD.headR + 0.06, 0);
          break;
      }
    } else {
      if (unit.classId === 'fallen_seren') {
        const base = LOOKS.cleric;
        const dark = {
          ...base,
          colours: {
            body: shade(base.colours.body, 0.3),
            robe: shade(base.colours.robe, 0.22),
            legs: shade(base.colours.legs, 0.3),
            hair: shade(base.colours.hair, 0.35),
            skin: shade(base.colours.skin, 0.55),
          },
        };
        const f = buildFigure(dark);
        f.look = dark;
        f.root.scale.setScalar(0.7);
        group.add(f.root);
        group.userData.rig = f;
        group.userData.ranged = dark.attack === 'shoot' || dark.attack === 'cast';
      } else {
        (BUILDS[unit.classId] ?? defaultBuilder)(group, color);
      }
    }
    }
  }
  addTeamRing(group, unit.team);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.62, 24),
    new THREE.MeshBasicMaterial({
      color: 0x66ffee,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  ring.name = 'readyRing';
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  ring.userData.readyRing = true;
  group.add(ring);
  group.userData.ringUpdate = (time = 0) => {
    if (unit.team !== 'player' || !ring.visible || !unit.alive || unit.acted) return;
    const p = 0.5 + 0.5 * Math.sin((time || 0) * 4);
    ring.material.opacity = 0.55 + 0.45 * p;
    ring.scale.setScalar(1 + 0.12 * p);
  };

  // 지휘관 표식: 머리 위 금색 뿔 (지휘관 처치 목표의 대상)
  if (unit.commander) {
    const mark = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 4), new THREE.MeshBasicMaterial({ color: 0xffd84a }));
    mark.name = 'commanderMark';
    mark.rotation.x = Math.PI;
    mark.position.y = 2.1;
    group.add(mark);
  }

  group.userData.unitId = unit.id;
  const ap = unit.charId ? CHARACTERS[unit.charId]?.appearance : null;
  const baseScale = (group.userData.glb ? 1 : (CLASS_SIZES[unit.classId] ?? 1) * (ap?.scale ?? 1)) * CONFIG.unitScale;
  group.userData.baseScale = baseScale;
  group.scale.setScalar(baseScale);
  return group;
}

function applyReadyRing(group, unit) {
  const ring = group.getObjectByName('readyRing');
  if (!ring) return;
  const alive = unit.alive;
  const canAct = alive && !unit.acted;
  if (unit.team === 'enemy') {
    ring.visible = alive;
    ring.material.color.setHex(0xff5544);
    ring.material.opacity = alive ? 0.7 : 0;
    ring.scale.setScalar(alive ? 1 : 0.6);
    return;
  }
  if (canAct) {
    ring.visible = true;
    ring.material.color.setHex(0x66ffee);
    ring.material.opacity = 0.85;
    ring.scale.setScalar(1);
  } else {
    ring.visible = true;
    ring.material.color.setHex(0x777777);
    ring.material.opacity = 0.35;
    ring.scale.setScalar(0.85);
  }
}

export function placeUnitMesh(mesh, grid, unit) {
  const w = tileToWorld(unit.x, unit.y);
  const tile = grid.tiles[unit.y * grid.w + unit.x];
  mesh.position.set(w.x, tileTopY(tile), w.z);
}

export function setUnitMeshState(mesh, unit) {
  mesh.visible = unit.alive;

  mesh.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.readyRing) return;
    if (!mesh.userData.colorsReady) {
      o.material = o.material.clone();
      o.material.userData.baseColor = o.material.color.clone();
    }
    const bc = o.material.userData.baseColor;
    if (bc) o.material.color.copy(unit.acted ? bc.clone().multiplyScalar(0.6) : bc);
  });
  mesh.userData.colorsReady = true;
  applyReadyRing(mesh, unit);
}

export function animateAttack(mesh, targetPos, done) {
  const start = mesh.position.clone();
  const dir = new THREE.Vector3().subVectors(targetPos, start);
  const clock = new THREE.Clock();
  const dur = CONFIG.attack.lunge;
  function frame() {
    const t = Math.min(clock.getElapsedTime() / dur, 1);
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
    const t = Math.min(clock.getElapsedTime() / dur, 1);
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
    const t = Math.min(clock.getElapsedTime() / dur, 1);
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
