// 타일 하이라이트 오버레이 렌더러 (move/attack/select)
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { tileToWorld, getTile } from './grid.js';
import { tileTopY } from './mapRenderer.js';

export function createHighlighter(scene, grid) {
  const geometry = new THREE.PlaneGeometry(0.9, 0.9);
  geometry.rotateX(-Math.PI / 2);

  const materialCache = new Map();
  const meshes = [];

  function material(kind) {
    let mat = materialCache.get(kind);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({
        color: CONFIG.highlight[kind],
        transparent: true,
        opacity: CONFIG.highlight.opacity,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      materialCache.set(kind, mat);
    }
    return mat;
  }

  function clear() {
    for (const mesh of meshes) scene.remove(mesh);
    meshes.length = 0;
  }

  function show(tiles, kind) {
    clear();
    const mat = material(kind);
    for (const t of tiles) {
      const tile = getTile(grid, t.x, t.y);
      if (!tile) continue;
      const p = tileToWorld(t.x, t.y, tile.h);
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(p.x, tileTopY(tile) + 0.035, p.z);
      scene.add(mesh);
      meshes.push(mesh);
    }
  }

  return { show, clear };
}
