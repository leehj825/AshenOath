import * as THREE from 'three';
import CONFIG from '../config.js';
import { tileToWorld, tileKey, getTile } from './grid.js';
import { visibleSet } from '../core/torch.js';

export function createIntentLines(scene, grid) {
  let prev = [];
  const coneGeo = new THREE.ConeGeometry(CONFIG.TILE * 0.18, CONFIG.TILE * 0.5, 6);

  function disposeAll(objs) {
    for (const o of objs) {
      scene.remove(o);
      o.geometry?.dispose();
      o.material?.dispose();
    }
    prev = [];
  }

  function update(state, intents) {
    disposeAll(prev);
    if (!intents?.length) return;
    const vis = visibleSet(state);
    for (const it of intents) {
      const color = it.kind === 'chant' ? CONFIG.highlight.chantEnemy : CONFIG.highlight.attack;
      const e = state.units.find((u) => u.id === it.enemyId);
      const t = state.units.find((u) => u.id === it.targetId);
      if (!e || !t) continue;
      if (!vis.has(tileKey(e.x, e.y)) || !vis.has(tileKey(t.x, t.y))) continue;

      const we = tileToWorld(e.x, e.y);
      const wt = tileToWorld(t.x, t.y);
      const yE = we.y + CONFIG.HEIGHT_STEP * 1.3;
      const yT = getTile(grid, t.x, t.y)?.h * CONFIG.HEIGHT_STEP + CONFIG.HEIGHT_STEP;

      const geo = new THREE.BufferGeometry();
      geo.setFromPoints([
        new THREE.Vector3(we.x, yE, we.z),
        new THREE.Vector3(wt.x, yT, wt.z),
      ]);
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 })
      );
      scene.add(line);
      prev.push(line);

      const cone = new THREE.Mesh(
        coneGeo,
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
      );
      cone.position.set(wt.x, yT + CONFIG.HEIGHT_STEP * 0.4, wt.z);
      scene.add(cone);
      prev.push(cone);
    }
  }

  function dispose() {
    disposeAll(prev);
    coneGeo.dispose();
  }

  return { update, dispose };
}
