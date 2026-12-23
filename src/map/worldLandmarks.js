// worldLandmarks.js — iconic landmark clusters per zone (M23 / 203d)
import * as THREE from 'three';
import { islandHeight } from './worldIsland.js';

function zoneX(zi) { return -9.6 + zi * 4.8; }

export function buildWorldLandmarks(disposables = []) {
  const group = new THREE.Group();
  group.name = 'worldLandmarks';
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, flatShading: true });
  const box = (t, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };
  const cone = (t, r, h, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat(c));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };

  // landmark-ashfield: palisade camp around a fire pit
  {
    const px = zoneX(0) + 1.6, pz = -1.6;
    const g = new THREE.Group();
    g.name = 'landmark-ashfield';
    g.position.set(px, islandHeight(px, pz) ?? 0, pz);
    group.add(g);
    // 12 palisade stakes, each a post + pointed tip
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2, sx = Math.cos(a) * 0.85, sz = Math.sin(a) * 0.85;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), mat(0x5a4326));
      post.position.set(sx, 0.3, sz); g.add(post); disposables.push(post);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 4), mat(0x6b5030));
      tip.position.set(sx, 0.7, sz); g.add(tip); disposables.push(tip);
    }
    // fire pit: 4 stones + ash
    box(g, 0.18, 0.12, 0.18, 0x33332f, 0.18, 0.06, 0.18);
    box(g, 0.18, 0.12, 0.18, 0x33332f, -0.18, 0.06, 0.18);
    box(g, 0.18, 0.12, 0.18, 0x33332f, 0.18, 0.06, -0.18);
    box(g, 0.18, 0.12, 0.18, 0x33332f, -0.18, 0.06, -0.18);
    box(g, 0.24, 0.06, 0.24, 0x7a7a72, 0, 0.03, 0);
    // two tents: base + 2 tilted roof panels
    for (const tx of [-0.55, 0.55]) {
      box(g, 0.4, 0.1, 0.4, 0x5a2f24, tx, 0.15, 0);
      box(g, 0.44, 0.12, 0.2, 0x7a3b2e, tx - 0.1, 0.3, 0).rotation.z = 0.5;
      box(g, 0.44, 0.12, 0.2, 0x7a3b2e, tx + 0.1, 0.3, 0).rotation.z = -0.5;
    }
    // banner: pole + finial + cloth
    box(g, 0.05, 0.9, 0.05, 0x6b5030, 0.5, 0.45, 0.5);
    cone(g, 0.05, 0.12, 0xc9a227, 0.5, 0.95, 0.5);
    box(g, 0.02, 0.3, 0.2, 0xb23b3b, 0.5, 0.75, 0.5);
  }

  // landmark-thornwood: giant thorned voxel tree
  {
    const px = zoneX(1) + 1.6, pz = -1.6;
    const g = new THREE.Group();
    g.name = 'landmark-thornwood';
    g.position.set(px, islandHeight(px, pz) ?? 0, pz);
    group.add(g);
    // 4 roots spreading from base
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + 0.3;
      const root = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.3), mat(0x3a2a1a));
      root.position.set(Math.cos(a) * 0.25, 0.05, Math.sin(a) * 0.25);
      root.rotation.y = -a; g.add(root); disposables.push(root);
    }
    // trunk: 4 stacked boxes tapering up
    box(g, 0.5, 0.4, 0.5, 0x4a3320, 0, 0.2, 0);
    box(g, 0.46, 0.4, 0.46, 0x4a3320, 0, 0.6, 0);
    box(g, 0.4, 0.4, 0.4, 0x4a3320, 0, 1.0, 0);
    box(g, 0.34, 0.4, 0.34, 0x4a3320, 0, 1.4, 0);
    // canopy: 15 cubes (two greens), max top 2.6
    const canopy = [
      [0, 1.8, 0, 0.9, 0x2f5a2c], [0.4, 1.9, 0.1, 0.6, 0x3f7a35], [-0.4, 1.9, -0.1, 0.6, 0x3f7a35],
      [0.1, 1.9, 0.4, 0.6, 0x2f5a2c], [-0.1, 1.9, -0.4, 0.6, 0x2f5a2c], [0.3, 2.1, -0.3, 0.55, 0x3f7a35],
      [-0.3, 2.1, 0.3, 0.55, 0x3f7a35], [0.35, 2.0, 0.35, 0.55, 0x2f5a2c], [-0.35, 2.0, -0.35, 0.55, 0x2f5a2c],
      [0, 2.2, 0.2, 0.55, 0x3f7a35], [0, 2.2, -0.2, 0.55, 0x3f7a35], [0.2, 2.35, 0, 0.5, 0x2f5a2c],
      [-0.2, 2.35, 0, 0.5, 0x2f5a2c], [0, 2.45, 0, 0.45, 0x3f7a35], [0.1, 2.15, 0.1, 0.5, 0x2f5a2c],
    ];
    for (const [cx, cy, cz, s, col] of canopy) box(g, s, s, s, col, cx, cy, cz);
    // thorns: 5 red spikes on the canopy
    box(g, 0.06, 0.2, 0.06, 0x9a2a2a, 0.5, 1.6, 0.3);
    box(g, 0.06, 0.2, 0.06, 0x9a2a2a, -0.5, 1.7, -0.3);
    box(g, 0.06, 0.2, 0.06, 0x9a2a2a, 0.3, 2.0, -0.45);
    box(g, 0.06, 0.2, 0.06, 0x9a2a2a, -0.3, 2.1, 0.4);
    box(g, 0.06, 0.22, 0.06, 0x9a2a2a, 0, 2.65, 0);
  }

  // Future zones: crypt / fortress / throne clusters added in later steps.
  return group;
}

export default buildWorldLandmarks;
