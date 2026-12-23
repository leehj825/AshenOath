// worldFeatures.js — lava river + stone staircases (M23 / 203g)
import * as THREE from 'three';
import { islandHeight } from './worldIsland.js';

function zoneX(zi) { return -9.6 + zi * 4.8; }

export function buildWorldFeatures(disposables = []) {
  const group = new THREE.Group();
  group.name = 'worldFeatures';
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, flatShading: true });
  const box = (t, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };
  const ebox = (t, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, flatShading: true }));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };

  // worldLava: a winding lava river through the fortress zone + a shorter crack in the throne zone
  {
    const fx = zoneX(3); // 4.8
    const g = new THREE.Group();
    g.name = 'worldLava';
    g.position.set(fx, 0, -6);
    group.add(g);
    // winding channel from z=-6 (back) to z=-1, x kept between zoneX-2.2 and zoneX-1.4, clear of the node column
    const channel = [
      [0, 0.0], [0.12, 0.5], [0.2, 1.0], [0.14, 1.5], [0.0, 2.0],
      [-0.1, 2.5], [-0.12, 3.0], [0.0, 3.5], [0.14, 4.0], [0.2, 4.5],
      [0.1, 5.0], [0.0, 5.5],
    ];
    for (const [ox, oz] of channel) {
      const wx = fx + ox - 2.0;
      const wz = -6 + oz;
      const by = islandHeight(wx, wz) ?? 0;
      ebox(g, 0.5, 0.05, 0.7, 0xff5a14, ox, 0.02 + by, oz);
    }
    // dark rock edges along both banks
    for (const [ox, oz] of channel) {
      box(g, 0.14, 0.12, 0.7, 0x2a1c14, ox - 0.34, 0.06, oz);
      box(g, 0.14, 0.12, 0.7, 0x2a1c14, ox + 0.34, 0.06, oz);
    }
    // shorter lava crack strip in the throne zone (zone 4)
    const tx = zoneX(4); // 9.6
    const crack = [
      [tx - 1.7, 4.0], [tx - 1.78, 3.4], [tx - 1.72, 2.8],
    ];
    for (const [wx, wz] of crack) {
      const by = islandHeight(wx, wz) ?? 0;
      ebox(g, 0.36, 0.05, 0.55, 0xff5a14, wx - fx, 0.02 + by, wz + 6);
    }
    for (const [wx, wz] of crack) {
      box(g, 0.12, 0.1, 0.55, 0x2a1c14, wx - 0.3 - fx, 0.05, wz + 6);
      box(g, 0.12, 0.1, 0.55, 0x2a1c14, wx + 0.3 - fx, 0.05, wz + 6);
    }
  }

  // worldStairs: two short stone staircases climbing onto the back ridge
  {
    const g = new THREE.Group();
    g.name = 'worldStairs';
    g.position.set(0, 0, 0);
    group.add(g);
    const stairs = [
      { bx: -4.8, bz: -4.5 },
      { bx: 7.2, bz: -4.5 },
    ];
    for (const { bx, bz } of stairs) {
      for (let s = 0; s < 4; s += 1) {
        const stepZ = bz + s * 0.33;
        const stepY = islandHeight(bx, stepZ) ?? 0;
        const depth = 0.32;
        box(g, 0.9, 0.15, depth, 0x6a6a64, bx, 0.15 * (s + 1) / 2, stepZ);
        box(g, 0.14, 0.15, depth, 0x5a5a54, bx - 0.45, 0.15 * (s + 1) / 2, stepZ);
        box(g, 0.14, 0.15, depth, 0x5a5a54, bx + 0.45, 0.15 * (s + 1) / 2, stepZ);
        box(g, 0.9, 0.1, 0.12, 0x565650, bx, 0.15 * (s + 1), stepZ + depth / 2);
      }
    }
  }

  return group;
}

export default buildWorldFeatures;
