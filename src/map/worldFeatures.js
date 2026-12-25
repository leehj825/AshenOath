// worldFeatures.js — lava river + stone staircases (M23 / 203g)
import * as THREE from 'three';
import { islandHeight } from './worldIsland.js';
import { RIVER_PATH, LAVA_PATH, ROAD_LINKS } from './worldLayout.js';
import { getWorldTex, texMat } from './worldTextures.js';

export function buildWorldFeatures(disposables = []) {
  const group = new THREE.Group();
  group.name = 'worldFeatures';
  const mat = (c) => texMat(c, 'stone');
  const box = (t, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };
  const ebox = (t, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, flatShading: true }));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };

  const walkPath = (path, stepLen, fn) => {
    for (let i = 1; i < path.length; i += 1) {
      const [ax, az] = path[i - 1];
      const [bx, bz] = path[i];
      const len = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.round(len / stepLen));
      for (let k = 0; k < n; k += 1) {
        const t = (k + 0.5) / n;
        fn(ax + (bx - ax) * t, az + (bz - az) * t, Math.atan2(bx - ax, bz - az), len / n);
      }
    }
  };

  // worldLava: 요새 뒤에서 흘러내리는 용암 강
  {
    const g = new THREE.Group();
    g.name = 'worldLava';
    group.add(g);
    walkPath(LAVA_PATH, 0.55, (x, z, yaw, seg) => {
      const m = ebox(g, 0.9, 0.06, seg + 0.15, 0xff5a14, x, -0.1, z);
      m.rotation.y = yaw;
      const edge = ebox(g, 0.12, 0.2, seg + 0.1, 0x2a1c14, x, 0, z);
      edge.material.emissiveIntensity = 0;
      edge.position.x += Math.cos(yaw) * 0.55;
      edge.position.z -= Math.sin(yaw) * 0.55;
      edge.rotation.y = yaw;
      const edge2 = box(g, 0.12, 0.2, seg + 0.1, 0x2a1c14, x - Math.cos(yaw) * 0.55, 0, z + Math.sin(yaw) * 0.55);
      edge2.rotation.y = yaw;
    });
  }

  // worldRiver: 권역 1·2 사이를 흐르는 강 + 길이 건너는 곳마다 나무다리
  {
    const g = new THREE.Group();
    g.name = 'worldRiver';
    group.add(g);
    walkPath(RIVER_PATH, 0.6, (x, z, yaw, seg) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.05, seg + 0.2),
        new THREE.MeshStandardMaterial({ color: 0x2f6a9f, flatShading: true, transparent: true, opacity: 0.8 }),
      );
      m.position.set(x, -0.08, z);
      m.rotation.y = yaw;
      g.add(m);
      disposables.push(m);
    });
    for (const [a, b] of ROAD_LINKS) {
      for (let i = 1; i < RIVER_PATH.length; i += 1) {
        const r0 = RIVER_PATH[i - 1], r1 = RIVER_PATH[i];
        const d1x = b[0] - a[0], d1z = b[1] - a[1], d2x = r1[0] - r0[0], d2z = r1[1] - r0[1];
        const den = d1x * d2z - d1z * d2x;
        if (Math.abs(den) < 1e-6) continue;
        const t = ((r0[0] - a[0]) * d2z - (r0[1] - a[1]) * d2x) / den;
        const u = ((r0[0] - a[0]) * d1z - (r0[1] - a[1]) * d1x) / den;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        const bx = a[0] + d1x * t, bz = a[1] + d1z * t;
        const yaw = Math.atan2(d1x, d1z);
        const plank = box(g, 0.9, 0.08, 2.4, 0x6a4a2a, bx, 0.1, bz);
        plank.rotation.y = yaw;
        for (const s of [-1, 1]) {
          const rail = box(g, 0.06, 0.25, 2.4, 0x4a3320, bx + Math.cos(yaw) * 0.42 * s, 0.22, bz - Math.sin(yaw) * 0.42 * s);
          rail.rotation.y = yaw;
        }
      }
    }
  }

  // worldStairs: 길 곁 돌계단 (언덕 위로 오르는 길목)
  {
    const g = new THREE.Group();
    g.name = 'worldStairs';
    group.add(g);
    let made = 0;
    for (const [a, b] of ROAD_LINKS) {
      if (made >= 3) break;
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 2.95) continue;
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
      for (let st = 0; st < 5; st += 1) {
        const off = (st - 2) * 0.2;
        const px = mx + Math.sin(yaw) * off, pz = mz + Math.cos(yaw) * off;
        const base = islandHeight(px, pz) ?? 0;
        const s1 = box(g, 0.9, 0.12, 0.34, 0x6a6a64, px, base + 0.06 + st * 0.06, pz);
        s1.rotation.y = yaw;
      }
      made += 1;
    }
  }

  return group;
}

export default buildWorldFeatures;
