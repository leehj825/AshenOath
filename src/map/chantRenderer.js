// 렌더: 영창(Chanting) 영향 구역 플랫 오버레이 (player=주황, enemy=보라)
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { tileToWorld, getTile } from './grid.js';
import { tileTopY } from './mapRenderer.js';
import { getChantZones } from '../core/chantZones.js';

export function createChantRenderer(scene, grid) {
  const geometry = new THREE.PlaneGeometry(1, 1);
  geometry.rotateX(-Math.PI / 2);

  const materialCache = new Map();
  const meshes = [];

  function material(team) {
    let mat = materialCache.get(team);
    if (!mat) {
      const color = team === 'player' ? CONFIG.highlight.chantPlayer : CONFIG.highlight.chantEnemy;
      mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      });
      materialCache.set(team, mat);
    }
    return mat;
  }

  function update(state) {
    for (const mesh of meshes) scene.remove(mesh);
    meshes.length = 0;

    for (const zone of getChantZones(state)) {
      const tile = getTile(grid, zone.x, zone.y);
      if (!tile) continue;
      const p = tileToWorld(zone.x, zone.y, tile.h);
      const mesh = new THREE.Mesh(geometry, material(zone.team));
      mesh.position.set(p.x, tileTopY(tile) + 0.02, p.z);
      scene.add(mesh);
      meshes.push(mesh);
    }
  }

  function dispose() {
    for (const mesh of meshes) scene.remove(mesh);
    meshes.length = 0;
    geometry.dispose();
    for (const mat of materialCache.values()) mat.dispose();
    materialCache.clear();
  }

  return { update, dispose };
}
