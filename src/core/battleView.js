// 배틀 씬 세업/리프레시 로직 (three 렌더)
import { buildMap, disposeMap } from '../map/mapRenderer.js';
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

  const meshes = new Map();
  for (const u of state.units) {
    const m = createUnitMesh(u);
    scene.scene.add(m);
    placeUnitMesh(m, grid, u);
    anim.add(m);
    setUnitMeshState(m, u);
    meshes.set(u.id, m);
  }

  const fog = createFog(scene.scene, grid);
  const intent = createIntentLines(scene.scene, grid);
  const chant = createChantRenderer(scene.scene, grid);
  const hud = createHud(hudRoot);
  const atmo = createAtmosphere(scene.scene, state.zoneIndex);
  const anim = createAnimator();

  function refresh(selected) {
    for (const u of state.units) {
      let m = meshes.get(u.id);
      if (!m) {
        m = createUnitMesh(u);
        scene.scene.add(m);
        anim.add(m);
        meshes.set(u.id, m);
      }
      placeUnitMesh(m, grid, u);
      setUnitMeshState(m, u);
      fx.chantMarker(u, !!u.chant && u.alive);
    }
    fog.update(state, meshes);
    intent.update(state, state.phase === 'player' ? getIntents(state) : []);
    chant.update(state);
    hud.update(state, selected);
  }

  function update(dt) {
    fx.update(dt);
    atmo.update(dt, state.torch);
    anim.update(dt);
  }

  function dispose() {
    hi.clear();
    for (const m of meshes.values()) scene.scene.remove(m);
    meshes.clear();
    scene.scene.remove(mapGroup);
    intent.dispose();
    chant.dispose();
    fog.dispose();
    fx.clear();
    atmo.dispose();
    disposeMap(mapGroup);
    scene.scene.remove(decor);
    for (const d of decor.userData.disposables) d.dispose();
    hudRoot.innerHTML = '';
  }

  return { grid, meshes, hi, fx, fog, hud, pick, refresh, update, dispose };
}

export default createBattleView;
