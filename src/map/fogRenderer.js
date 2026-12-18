// 렌더: 타일별 안개 메쉬 & 적 가시성 반영 (three)
import * as THREE from 'three';
import { tileToWorld, tileKey } from '../map/grid.js';
import { tileTopY } from '../map/mapRenderer.js';
import { visibleSet } from '../core/torch.js';

export function createFog(scene, grid) {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x000008,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });

  const meshes = [];
  for (let y = 0; y < grid.h; y++) {
    for (let x = 0; x < grid.w; x++) {
      const tile = grid.tiles[y * grid.w + x];
      const m = new THREE.Mesh(geo, mat);
      const w = tileToWorld(x, y);
      m.position.set(w.x, tileTopY(tile) + 0.02, w.z);
      m.userData = { x, y };
      scene.add(m);
      meshes[y * grid.w + x] = m;
    }
  }

  function update(state, unitMeshes) {
    const vis = visibleSet(state);
    for (const m of meshes) m.visible = !vis.has(tileKey(m.userData.x, m.userData.y));
    for (const u of state.units) {
      if (u.team !== 'enemy' || !u.alive) continue;
      const mesh = unitMeshes.get(u.id);
      if (mesh) mesh.visible = vis.has(tileKey(u.x, u.y));
    }
  }

  function dispose() {
    for (const m of meshes) {
      scene.remove(m);
    }
    geo.dispose();
    mat.dispose();
  }

  return { update, dispose };
}
