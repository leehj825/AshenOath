// 로우폴리 타일 메쉬 빌더/디스포저 (three 렌더)
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { tileToWorld } from './grid.js';

export function tileTopY(tile) {
  return tile.h * CONFIG.HEIGHT_STEP + CONFIG.HEIGHT_STEP;
}

export function buildMap(grid) {
  const group = new THREE.Group();
  const geoCache = new Map();
  const matCache = new Map();
  const geometries = [];
  const materials = [];

  for (let y = 0; y < grid.h; y++) {
    for (let x = 0; x < grid.w; x++) {
      const tile = grid.tiles[y * grid.w + x];
      const boxH = Math.max(0.2, (tile.h + 1) * CONFIG.HEIGHT_STEP);

      let geo = geoCache.get(boxH);
      if (!geo) {
        geo = new THREE.BoxGeometry(CONFIG.TILE * 0.98, boxH, CONFIG.TILE * 0.98);
        geoCache.set(boxH, geo);
        geometries.push(geo);
      }

      const shallow = tile.type === 'water' && !tile.blocked;
      const matKey = shallow ? 'shallow' : tile.type;
      let mat = matCache.get(matKey);
      if (!mat) {
        mat = new THREE.MeshStandardMaterial({
          color: CONFIG.tileColors[tile.type] ?? 0x888888,
          flatShading: true,
          transparent: shallow,
          opacity: shallow ? CONFIG.shallowWaterOpacity : 1,
        });
        matCache.set(matKey, mat);
        materials.push(mat);
      }

      const mesh = new THREE.Mesh(geo, mat);
      const p = tileToWorld(x, y, tile.h);
      const top = tileTopY(tile);
      mesh.position.set(p.x, top - boxH / 2, p.z);
      mesh.userData = { tileX: x, tileY: y };
      group.add(mesh);
    }
  }

  group.userData.disposables = [...geometries, ...materials];
  return group;
}

export function disposeMap(group) {
  const disposables = group?.userData?.disposables;
  if (!disposables) return;
  for (const item of disposables) item.dispose();
}
