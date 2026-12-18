// M2 진입점: 플레이 가능한 스쿼드 skirmish 배선 (씬/지도/피커/하이라이트/턴)
import { createScene } from './core/scene.js';
import { createDemoMap } from './map/demoMap.js';
import { buildMap } from './map/mapRenderer.js';
import { createHighlighter } from './map/highlights.js';
import { createPicker } from './map/picking.js';
import { tileToWorld } from './map/grid.js';
import { createState, unitAt, aliveUnits, createUnit } from './core/state.js';
import { getMoveTiles, moveUnit, getAttackTargets, attackUnit, waitUnit } from './combat/actions.js';
import { useSkill, getSkillTargets } from './combat/skills.js';
import { startPhase, endPhase, isPhaseOver, checkWinner } from './core/turnManager.js';
import { decideAction, decideCast } from './entities/enemyAI.js';
import { createUnitMesh, placeUnitMesh, setUnitMeshState } from './entities/unitMesh.js';
import { createHud } from './ui/hud.js';
import { createEffects } from './combat/effects.js';
import { doCamp } from './core/camp.js';
import { pickCampTalk } from './entities/campTalks.js';
import { showDialogue, isDialogueOpen } from './ui/dialogue.js';
import { createFog } from './map/fogRenderer.js';
import { createCameraControls } from './core/cameraControls.js';
const canvas = document.getElementById('game');
const scene = createScene(canvas);
const grid = createDemoMap();
const mapGroup = buildMap(grid);
scene.scene.add(mapGroup);
const fx = createEffects(scene.scene, grid);
const hi = createHighlighter(scene.scene, grid);
const pick = createPicker(scene.camera, canvas, mapGroup);
const c = tileToWorld(grid.w / 2, grid.h / 2, 0);
scene.setTarget(c.x, 0, c.z);
const camCtl = createCameraControls(scene, canvas, { minX: c.x - grid.w, maxX: c.x + grid.w, minZ: c.z - grid.h, maxZ: c.z + grid.h });
const units = [
  createUnit('p1', 'warrior', 1, 9), createUnit('p2', 'dwarf', 2, 10), createUnit('p3', 'archer', 0, 10),
  createUnit('p4', 'mage', 0, 9), createUnit('p5', 'cleric', 1, 10), createUnit('p6', 'rogue', 3, 9),
  createUnit('e1', 'goblin', 8, 2), createUnit('e2', 'goblin', 9, 3), createUnit('e3', 'orc', 10, 1),
  createUnit('e4', 'goblin_archer', 9, 1), createUnit('e5', 'goblin_shaman', 10, 3),
];
const state = createState(grid, units, { spawns: [{ x: 11, y: 0 }, { x: 10, y: 0 }, { x: 11, y: 1 }, { x: 11, y: 2 }] });
startPhase(state, 'player');
const meshes = new Map();
for (const u of units) { const m = createUnitMesh(u); scene.scene.add(m); placeUnitMesh(m, grid, u); setUnitMeshState(m, u); meshes.set(u.id, m); }
const fog = createFog(scene.scene, grid);
const hud = createHud(document.getElementById('hud'));
let selected = null;
let skillMode = null;
function refreshMeshes() {
  for (const u of state.units) {
    let m = meshes.get(u.id);
    if (!m) { m = createUnitMesh(u); scene.scene.add(m); meshes.set(u.id, m); }
    placeUnitMesh(m, grid, u); setUnitMeshState(m, u);
    fx.chantMarker(u, !!u.chant && u.alive);
  }
  fog.update(state, meshes);
}
function showEvents() {
  for (const ev of state.events) {
    if (!ev.targetId) continue;
    const t = state.units.find((u) => u.id === ev.targetId);
    if (t) {
      fx.burst(t.x, t.y);
      fx.floatText(t.x, t.y, '-' + ev.damage, '#ff8080');
    }
  }
}
function afterAction() {
  checkWinner(state); refreshMeshes(); hud.update(state, selected);
  if (state.phase === 'player' && isPhaseOver(state)) { endPhase(state); showEvents(); runEnemyPhase(); }
}
function selectUnit(unit) {
  selected = unit;
  skillMode = null;
  const moveTiles = getMoveTiles(state, unit), targets = getAttackTargets(state, unit);
  if (moveTiles.length) hi.show(moveTiles, 'move');
  else if (targets.length) hi.show(targets, 'attack');
  else hi.clear();
  hud.update(state, selected);
}
canvas.addEventListener('click', (e) => {
  if (isDialogueOpen()) return;
  if (state.phase !== 'player' || state.winner) return;
  const t = pick(e.clientX, e.clientY);
  if (!t) return;
  if (skillMode) {
    const sk = getSkillTargets(state, selected, skillMode);
    if (sk.some((s) => s.x === t.x && s.y === t.y)) {
      const r = useSkill(state, selected, skillMode, t.x, t.y);
      if (r) {
        fx.floatText(t.x, t.y, r.amount ? '+' + r.amount : '영창!', r.amount ? '#7CFC7C' : '#c090ff');
        skillMode = null; selected = null; hi.clear(); afterAction(); return;
      }
    } else { skillMode = null; }
  }
  const clicked = unitAt(state, t.x, t.y);
  if (clicked && clicked.team === 'player' && !clicked.acted) { selectUnit(clicked); return; }
  if (!selected) return;
  if (getMoveTiles(state, selected).some((m) => m.x === t.x && m.y === t.y)) {
    moveUnit(state, selected, t.x, t.y);
    const targets = getAttackTargets(state, selected);
    targets.length ? hi.show(targets, 'attack') : hi.clear();
    afterAction();
    return;
  }
  if (clicked && clicked.team === 'enemy' && getAttackTargets(state, selected).includes(clicked)) {
    const r = attackUnit(state, selected, clicked);
    if (r && r.ok) fx.floatText(clicked.x, clicked.y, '-' + r.damage, '#ffffff');
    selected = null; hi.clear(); afterAction();
  }
});
hud.onAction((action) => {
  if (state.phase !== 'player' || state.winner) return;
  if (action === 'wait') {
    if (selected) waitUnit(selected);
    selected = null; hi.clear(); afterAction();
  } else if (action === 'end') {
    for (const u of aliveUnits(state, 'player')) u.acted = true;
    selected = null; hi.clear(); endPhase(state); showEvents(); runEnemyPhase();
  } else if (action === 'camp') {
    const r = doCamp(state);
    if (r.ok) {
      selected = null; hi.clear(); refreshMeshes();
      if (r.reinforcement) fx.floatText(r.reinforcement.x, r.reinforcement.y, '증원!', '#ff9040');
      showDialogue(pickCampTalk(state.rng).lines, () => {});
    } else {
      console.warn(r.reason);
    }
  } else if (action.startsWith('skill:')) {
    if (!selected) return;
    skillMode = action.slice(6);
    hi.show(getSkillTargets(state, selected, skillMode), 'attack');
  }
});
function runEnemyPhase() {
  const enemies = aliveUnits(state, 'enemy');
  let i = 0;
  function step() {
    if (i >= enemies.length) {
      const before = state.reinforced;
      endPhase(state); showEvents(); refreshMeshes(); hud.update(state, selected);
      if (state.reinforced > before) {
        const added = state.units[state.units.length - 1];
        fx.floatText(added.x, added.y, '증원!', '#ff9040');
      }
      return;
    }
    const u = enemies[i++];
    if (!u.alive) { step(); return; }
    const c = decideCast(state, u);
    if (c) { useSkill(state, u, c.skillId, c.tx, c.ty); waitUnit(u); checkWinner(state); refreshMeshes(); hud.update(state, selected); if (state.winner) return; setTimeout(step, 350); return; }
    const d = decideAction(state, u);
    if (d.moveTo) moveUnit(state, u, d.moveTo.x, d.moveTo.y);
    if (d.attack) attackUnit(state, u, d.attack);
    waitUnit(u); checkWinner(state); refreshMeshes(); hud.update(state, selected);
    if (state.winner) return;
    setTimeout(step, 350);
  }
  setTimeout(step, 350);
}
window.addEventListener('resize', scene.resize);
let last = performance.now();
function frame() { const now = performance.now(); const dt = (now - last) / 1000; last = now; camCtl.update(dt); fx.update(dt); scene.render(); requestAnimationFrame(frame); }
frame();
