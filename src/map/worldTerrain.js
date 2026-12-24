// 5권역 디오라마 지형 & 섬 밑 스커트 (로우폴리, 순수 렌더)

import * as THREE from 'three';
import { ZONES } from '../entities/zones.js';
import { zoneCenter } from './worldLayout.js';

const ZONE_COLORS = [0x6b5f55, 0x3f5a35, 0x4a5560, 0x7a4a3a, 0x3a2f45];

export function buildWorldTerrain(disposables) {
  const root = new THREE.Group();
  root.name = 'worldTerrain';

  for (let zi = 0; zi < ZONES.length; zi += 1) {
    const zx = zoneCenter(zi)[0];
    const zone = new THREE.Group();
    zone.name = 'terrain-' + zi;

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.1, 8.0),
      new THREE.MeshStandardMaterial({ color: ZONE_COLORS[zi], flatShading: true }),
    );
    strip.position.set(zx, 0, 0);
    zone.add(strip);
    disposables.push(strip);

    for (let k = 0; k < 10; k += 1) {
      const h = 0.1 + (((k * 7 + zi * 3) % 5)) * 0.1;
      const w = 1.4 + ((k + zi) % 3) * 0.4;
      const geo = new THREE.BoxGeometry(w, h, 1.2);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(ZONE_COLORS[zi]).multiplyScalar(0.8 + (k % 3) * 0.07),
        flatShading: true,
      });
      const chunk = new THREE.Mesh(geo, mat);
      chunk.position.set(
        zx - 1.0 + (k % 4) * 0.6,
        h / 2,
        -3.0 + k * 0.67,
      );
      zone.add(chunk);
      disposables.push(chunk);
    }

    root.add(zone);
  }

  const skirt = new THREE.Group();
  skirt.name = 'worldSkirt';
  const skirtLevels = [
    { scale: 0.92, thick: 0.4, shade: 0.7 },
    { scale: 0.7, thick: 0.55, shade: 0.55 },
    { scale: 0.5, thick: 0.65, shade: 0.45 },
    { scale: 0.32, thick: 0.8, shade: 0.35 },
  ];
  let topY = -0.2;
  for (const lvl of skirtLevels) {
    const geo = new THREE.BoxGeometry(24 * lvl.scale, lvl.thick, 9 * lvl.scale);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x3a3a42).multiplyScalar(lvl.shade),
      flatShading: true,
    });
    const slab = new THREE.Mesh(geo, mat);
    slab.name = 'skirt-' + lvl.scale;
    slab.position.set(0, topY - lvl.thick / 2, 0);
    skirt.add(slab);
    disposables.push(slab);
    topY -= lvl.thick;
  }
  root.add(skirt);

  return root;
}
