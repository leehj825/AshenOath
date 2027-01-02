// 배틀 씬 세업/리프레시 로직 (three 렌더)
import * as THREE from 'three';
import { buildMap, disposeMap, tileTopY } from '../map/mapRenderer.js';
import { tileToWorld, manhattan } from '../map/grid.js';
import { createMotion } from './motion.js';
import { syncUnits } from './motionSync.js';
import { createHighlighter } from '../map/highlights.js';
import { createPicker } from '../map/picking.js';
import { createUnitMesh, placeUnitMesh, setUnitMeshState, animateAttack, animateHit, animateKO } from '../entities/unitMesh.js';
import { createFog } from '../map/fogRenderer.js';
import { createIntentLines } from '../map/intentRenderer.js';
import { createChantRenderer } from '../map/chantRenderer.js';
import { getIntents } from './intent.js';
import { createEffects } from '../combat/effects.js';
import { createHud } from '../ui/hud.js';
import { createAtmosphere } from './atmosphere.js';
import { createAnimator } from './animator.js';
import { buildDecor } from '../map/decor.js';
import { getZone } from '../entities/zones.js';
import { createShake } from './shake.js';
import { CONFIG } from '../config.js';

export function createBattleView({ scene, state, hudRoot }) {
  const grid = state.grid;
  const mapGroup = buildMap(grid);
  scene.scene.add(mapGroup);

  const decor = buildDecor(grid, getZone(state.zoneIndex).id);
  scene.scene.add(decor);

  const fx = createEffects(scene.scene, grid);
  const hi = createHighlighter(scene.scene, grid);
  const pick = createPicker(scene.camera, scene.renderer.domElement, mapGroup,
    () => state.units.filter((u) => u.alive && meshes.has(u.id)).map((u) => ({ unit: u, mesh: meshes.get(u.id) })));

  const anim = createAnimator();
  const motion = createMotion();
  const shake = createShake(scene.camera);
  const shakeTimers = [];
  const fxTimers = [];
  const prevChants = new Map();
  const meshes = new Map();
  for (const u of state.units) {
    const m = createUnitMesh(u);
    scene.scene.add(m);
    placeUnitMesh(m, grid, u);
    anim.add(m);
    setUnitMeshState(m, u);
    meshes.set(u.id, m);
  }

  const items0 = state.units.map((u) => {
    const m = meshes.get(u.id);
    const w = tileToWorld(u.x, u.y);
    const tile = grid.tiles[u.y * grid.w + u.x];
    return { mesh: m, unit: u, pos: { x: w.x, y: tileTopY(tile), z: w.z } };
  });
  syncUnits(motion, items0);

  const fog = createFog(scene.scene, grid);
  const intent = createIntentLines(scene.scene, grid);
  const chant = createChantRenderer(scene.scene, grid);
  const hud = createHud(hudRoot);
  const atmo = createAtmosphere(scene.scene, state.zoneIndex, { w: grid.w, h: grid.h });

  let exitMarker = null;
  let pulseT = 0;
  // 공격 동작·투사체가 끝날 때까지 남은 시간(초)
  let strikeLeft = 0;
  function buildExitMarker() {
    const obj = state.objective;
    if (!obj || obj.type !== 'escort') return null;
    const p = worldPosOfTile(obj.exitX, obj.exitY);
    const group = new THREE.Group();
    const disposables = [];

    const tileGeo = new THREE.PlaneGeometry(0.9, 0.9);
    tileGeo.rotateX(-Math.PI / 2);
    const tileMat = new THREE.MeshBasicMaterial({
      color: CONFIG.highlight.select,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const tile = new THREE.Mesh(tileGeo, tileMat);
    tile.position.set(p.x, p.y + 0.03, p.z);
    group.add(tile);
    disposables.push(tileGeo, tileMat);

    const ringGeo = new THREE.RingGeometry(0.35, 0.5, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffcf55,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(p.x, p.y + 0.05, p.z);
    group.add(ring);
    disposables.push(ringGeo, ringMat);

    group.userData.ring = ring;
    group.userData.disposables = disposables;
    scene.scene.add(group);
    return group;
  }
  exitMarker = buildExitMarker();

  function refresh(selected) {
    for (const u of state.units) {
      let m = meshes.get(u.id);
      if (!m) {
        m = createUnitMesh(u);
        scene.scene.add(m);
        anim.add(m);
        meshes.set(u.id, m);
      }
      fx.chantMarker(u, !!u.chant && u.alive);
    }

    const items = state.units.map((u) => {
      const m = meshes.get(u.id);
      const w = tileToWorld(u.x, u.y);
      const tile = grid.tiles[u.y * grid.w + u.x];
      return { mesh: m, unit: u, pos: { x: w.x, y: tileTopY(tile), z: w.z } };
    });
    const prevPos = new Map();
    for (const u of state.units) {
      const p = meshes.get(u.id)?.userData.prev;
      if (p) prevPos.set(u.id, { x: p.x, y: p.y });
    }
    const { damaged, died } = syncUnits(motion, items, strikeLeft);
    scheduleShake(damaged, died);
    scheduleFx(damaged, items, prevPos);

    for (const u of state.units) {
      if (!u.alive) continue;
      const prev = prevChants.get(u.id);
      if (prev && !u.chant && damaged.length) scheduleBlast(prev);
    }
    prevChants.clear();
    for (const u of state.units) {
      if (u.chant) prevChants.set(u.id, { skillId: u.chant.skillId, tx: u.chant.tx, ty: u.chant.ty });
    }

    for (const { mesh: m, unit: u } of items) {
      if (!motion.busy(m)) placeUnitMesh(m, grid, u);
      if (!motion.busy(m)) setUnitMeshState(m, u);
      else m.visible = true;
    }

    fog.update(state, meshes);
    intent.update(state, state.phase === 'player' ? getIntents(state) : []);
    chant.update(state);
    hud.update(state, selected);
  }

  function scheduleShake(damaged, died) {
    let p = 0;
    if (died.length) p = 1.2;
    else if (damaged.length) {
      p = damaged.some((d) => d.amount >= d.unit.maxHp * CONFIG.shake.threshold) ? 1 : 0.4;
    }
    if (!p) return;
    const ms = Math.max(0, motion.longest() * 1000 - 300);
    shakeTimers.push(setTimeout(() => shake.trigger(p), ms));
  }

  function scheduleBlast(chant) {
    const ms = Math.max(0, motion.longest() * 1000 - 300);
    fxTimers.push(setTimeout(() => {
      fx.explosion(chant.tx, chant.ty);
      shake.trigger(1);
    }, ms));
  }

  function scheduleFx(damaged, items, prevPos) {
    const sparkMs = Math.max(0, motion.longest() * 1000 - 300);
    for (const d of damaged) {
      fxTimers.push(setTimeout(() => fx.sparks(d.unit.x, d.unit.y), sparkMs));
    }
    const dustMs = Math.max(0, motion.longest() * 1000);
    for (const { unit } of items) {
      const p = prevPos.get(unit.id);
      if (p && (unit.x !== p.x || unit.y !== p.y)) {
        fxTimers.push(setTimeout(() => fx.dust(unit.x, unit.y), dustMs));
      }
    }
  }

  function busy() {
    return strikeLeft > 0 || motion.active();
  }

  // 전투가 끝나면 전술 표시(범위, 적 의도, 행동 대기 고리)를 지운다
  function calm() {
    hi.clear();
    intent.update(state, []);
    for (const m of meshes.values()) {
      const ring = m.getObjectByName('readyRing');
      if (ring) ring.visible = false;
    }
    // 지휘관을 잃거나 시간이 다해 남은 적은 물러난 것으로 친다
    for (const u of state.units) {
      const m = u.team === 'enemy' && u.alive ? meshes.get(u.id) : null;
      if (m) m.visible = false;
    }
  }

  function update(dt) {
    strikeLeft = Math.max(0, strikeLeft - dt);
    fx.update(dt);
    atmo.update(dt, state.torch);
    motion.update(dt);
    shake.update(dt);
    anim.update(dt);
    if (exitMarker) {
      pulseT += dt;
      const ring = exitMarker.userData.ring;
      const s = 1 + 0.18 * Math.sin(pulseT * 5);
      ring.scale.set(s, s, s);
      ring.rotation.y += dt * 1.5;
      ring.material.opacity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(pulseT * 5));
    }
  }

  function worldPosOfTile(tx, ty) {
    const w = tileToWorld(tx, ty);
    const tile = grid.tiles[ty * grid.w + tx];
    return { x: w.x, y: tileTopY(tile), z: w.z };
  }

  function strike(attackerId, tx, ty) {
    const m = meshes.get(attackerId);
    if (!m) return;
    const u = state.units.find((v) => v.id === attackerId);
    if (!u) return;
    const ax = u.x, ay = u.y;
    // 근접은 휘두르는 동작, 원거리는 투사체가 닿을 때까지 다음 행동을 미룬다
    strikeLeft = manhattan(ax, ay, tx, ty) >= 2 ? 0.25 : 0.55;
    if (manhattan(ax, ay, tx, ty) >= 2) {
      const colors = { archer: 0xd8c090, mage: 0xff7a30, cleric: 0xfff0a0 };
      fx.projectile(ax, ay, tx, ty, colors[u.classId] ?? 0xffffff);
    } else {
      motion.lunge(m, worldPosOfTile(tx, ty));
      fxTimers.push(setTimeout(() => fx.slash(ax, ay, tx, ty), 150));
    }
  }

  function dispose() {
    hi.clear();
    for (const t of shakeTimers) clearTimeout(t);
    for (const t of fxTimers) clearTimeout(t);
    for (const m of meshes.values()) scene.scene.remove(m);
    meshes.clear();
    scene.scene.remove(mapGroup);
    intent.dispose();
    chant.dispose();
    fog.dispose();
    fx.clear();
    atmo.dispose();
    if (exitMarker) {
      scene.scene.remove(exitMarker);
      for (const d of exitMarker.userData.disposables) d.dispose();
      exitMarker = null;
    }
    disposeMap(mapGroup);
    scene.scene.remove(decor);
    for (const d of decor.userData.disposables) d.dispose();
    hudRoot.innerHTML = '';
  }

  return { grid, meshes, hi, fx, fog, hud, pick, refresh, update, strike, dispose, motion, busy, calm };
}

export default createBattleView;
