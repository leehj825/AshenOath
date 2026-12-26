// 5권역 디오라마 지형 & 섬 밑 스커트 (로우폴리, 순수 렌더)

import * as THREE from 'three';
import { ZONES } from '../entities/zones.js';
import { zoneCenter } from './worldLayout.js';

const ZONE_COLORS = [0x7ab84e, 0x3d6b3a, 0x9a9da0, 0xd2a455, 0x5a2a24];
const ZONE_SHADES = [0x4e7d34, 0x1e3a22, 0x6e7276, 0xa67c33, 0x241312];

const hash01 = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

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
      const hash = hash01(zi * 13.7 + k * 7.3, zi * 5.1 + k * 11.9);
      const color = new THREE.Color(ZONE_COLORS[zi]).lerp(new THREE.Color(ZONE_SHADES[zi]), hash).multiplyScalar(0.92 + hash * 0.16);
      const geo = new THREE.BoxGeometry(w, h, 1.2);
      const mat = new THREE.MeshStandardMaterial({ color, flatShading: true });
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
