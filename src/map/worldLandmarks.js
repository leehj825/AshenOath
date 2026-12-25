// worldLandmarks.js — iconic landmark clusters per zone (M23 / 203d)
import * as THREE from 'three';
import { islandHeight } from './worldIsland.js';
import { landmarkPosition } from './worldLayout.js';
import { getWorldTex, texMat } from './worldTextures.js';

export function buildWorldLandmarks(disposables = []) {
  const group = new THREE.Group();
  group.name = 'worldLandmarks';
  // 구조물 본체는 wall, 말뚝·뿌리 같은 작은 것과 원뿔(산·첨탑)은 stone 질감
  const mat = (c) => texMat(c, 'wall');
  const smat = (c) => texMat(c, getWorldTex('stone') ? 'stone' : 'wall');
  const box = (t, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };
  const cone = (t, r, h, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), smat(c));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };
  const cyl = (t, r, h, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), smat(c));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };
  const ebox = (t, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, flatShading: true }));
    m.position.set(x, y, z); t.add(m); disposables.push(m); return m;
  };

  // landmark-ashfield: palisade camp around a fire pit
  {
    const [px, pz] = landmarkPosition(0);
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
    const [px, pz] = landmarkPosition(1);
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

  // landmark-crypt: ruined stone crypt with pillars, broken arch, glowing crystal
  {
    const [px, pz] = landmarkPosition(2);
    const g = new THREE.Group();
    g.name = 'landmark-crypt';
    g.position.set(px, islandHeight(px, pz) ?? 0, pz);
    group.add(g);
    // stepped stone base (3 stacked boxes)
    box(g, 1.6, 0.15, 1.6, 0x555550, 0, 0.075, 0);
    box(g, 1.3, 0.15, 1.3, 0x5e5e58, 0, 0.225, 0);
    box(g, 1.0, 0.15, 1.0, 0x666660, 0, 0.375, 0);
    // two pillars with capitals
    cyl(g, 0.12, 1.0, 0x7a7a72, -0.4, 0.875, 0);
    cyl(g, 0.12, 1.0, 0x7a7a72, 0.4, 0.875, 0);
    box(g, 0.28, 0.1, 0.28, 0x888880, -0.4, 1.42, 0);
    box(g, 0.28, 0.1, 0.28, 0x888880, 0.4, 1.42, 0);
    // broken arch: intact side (3 segments) + crumbled side (2 segments)
    box(g, 0.1, 0.5, 0.28, 0x707068, -0.1, 1.7, 0);
    box(g, 0.1, 0.4, 0.28, 0x707068, 0.1, 1.7, 0);
    box(g, 0.1, 0.3, 0.28, 0x6a6a62, 0.28, 1.6, 0);
    box(g, 0.1, 0.3, 0.28, 0x60605a, 0.46, 1.45, 0);
    // fallen arch blocks scattered on the floor
    box(g, 0.16, 0.1, 0.16, 0x60605a, 0.55, 0.42, 0.3);
    box(g, 0.14, 0.09, 0.14, 0x585852, 0.6, 0.4, -0.35);
    box(g, 0.15, 0.1, 0.15, 0x60605a, -0.55, 0.42, -0.3);
    box(g, 0.13, 0.08, 0.13, 0x585852, -0.6, 0.4, 0.32);
    // glowing blue-green crystal in the center
    ebox(g, 0.16, 0.4, 0.16, 0x44ffcc, 0, 0.6, 0);
    // six tombstones around the crypt floor
    box(g, 0.14, 0.34, 0.06, 0x8a8a80, -0.6, 0.56, 0.6);
    box(g, 0.14, 0.3, 0.06, 0x808078, 0.6, 0.54, 0.55);
    box(g, 0.14, 0.36, 0.06, 0x8a8a80, 0.6, 0.58, -0.6);
    box(g, 0.14, 0.3, 0.06, 0x808078, -0.6, 0.54, -0.55);
    box(g, 0.14, 0.32, 0.06, 0x888880, 0, 0.56, 0.7);
    box(g, 0.14, 0.32, 0.06, 0x888880, 0, 0.56, -0.7);
    // moss patches on the floor
    box(g, 0.3, 0.04, 0.3, 0x3f5a2c, -0.7, 0.39, 0.0);
    box(g, 0.26, 0.04, 0.26, 0x456a30, 0.7, 0.39, 0.0);
    box(g, 0.28, 0.04, 0.28, 0x3f5a2c, 0.0, 0.39, 0.75);
    box(g, 0.24, 0.04, 0.24, 0x456a30, 0.0, 0.39, -0.75);
    box(g, 0.22, 0.04, 0.22, 0x3f5a2c, 0.0, 0.39, 0.0);
  }

  // landmark-fortress: curtain wall with crenellations, two towers, lit gate
  {
    const [px, pz] = landmarkPosition(3);
    const g = new THREE.Group();
    g.name = 'landmark-fortress';
    g.position.set(px, islandHeight(px, pz) ?? 0, pz);
    group.add(g);
    // base platform
    box(g, 1.7, 0.12, 1.7, 0x6a5a44, 0, 0.06, 0);
    // curtain wall: 4 segments along the back and sides
    box(g, 0.12, 1.0, 1.6, 0x8a7a64, -0.7, 0.6, 0);
    box(g, 1.6, 1.0, 0.12, 0x8a7a64, 0, 0.6, -0.7);
    box(g, 0.12, 1.0, 0.6, 0x8a7a64, 0.7, 0.6, -0.5);
    box(g, 0.6, 1.0, 0.12, 0x8a7a64, 0.4, 0.6, -0.7);
    // crenellations: 8 merlons along the wall tops
    for (let i = 0; i < 4; i += 1) box(g, 0.12, 0.18, 0.12, 0x9a8a74, -0.7, 1.14, -0.6 + i * 0.4);
    for (let i = 0; i < 4; i += 1) box(g, 0.12, 0.18, 0.12, 0x9a8a74, -0.5 + i * 0.4, 1.14, -0.7);
    // two corner towers: cylindrical body + conical roof
    cyl(g, 0.28, 1.4, 0x7a4a3a, -0.7, 0.82, -0.7);
    cone(g, 0.36, 0.5, 0x5a3328, -0.7, 1.65, -0.7);
    cyl(g, 0.28, 1.2, 0x7a4a3a, 0.7, 0.72, 0.7);
    cone(g, 0.36, 0.45, 0x5a3328, 0.7, 1.45, 0.7);
    // gate: two jambs + lintel, dark opening between
    box(g, 0.14, 0.9, 0.14, 0x4a3a2a, -0.3, 0.56, 0.84);
    box(g, 0.14, 0.9, 0.14, 0x4a3a2a, 0.3, 0.56, 0.84);
    box(g, 0.78, 0.16, 0.14, 0x5a4a38, 0, 1.08, 0.84);
    // lit window row on the back wall
    ebox(g, 0.1, 0.16, 0.04, 0xffa040, -0.4, 0.7, -0.64);
    ebox(g, 0.1, 0.16, 0.04, 0xffa040, -0.1, 0.7, -0.64);
    ebox(g, 0.1, 0.16, 0.04, 0xffa040, 0.2, 0.7, -0.64);
    ebox(g, 0.1, 0.16, 0.04, 0xffa040, 0.5, 0.7, -0.64);
    // flag on the tallest tower: pole + finial + cloth
    box(g, 0.04, 0.5, 0.04, 0x6b5030, -0.7, 1.9, -0.7);
    cone(g, 0.05, 0.1, 0xc9a227, -0.7, 2.15, -0.7);
    box(g, 0.02, 0.24, 0.16, 0xb23b3b, -0.62, 1.95, -0.7);
    // rampart steps leading up to the gate
    box(g, 0.5, 0.12, 0.3, 0x6a5a44, 0, 0.12, 1.0);
    box(g, 0.46, 0.12, 0.28, 0x746450, 0, 0.24, 1.15);
    box(g, 0.42, 0.12, 0.26, 0x7e6e58, 0, 0.36, 1.28);
  }

  // landmark-throne: black dais, tall-backed stone throne, four purple spires, floating shards, violet orb
  {
    const [px, pz] = landmarkPosition(4);
    const g = new THREE.Group();
    g.name = 'landmark-throne';
    g.position.set(px, islandHeight(px, pz) ?? 0, pz);
    group.add(g);
    // black dais: 3 stacked steps
    box(g, 1.4, 0.16, 1.4, 0x1a1a22, 0, 0.08, 0);
    box(g, 1.1, 0.16, 1.1, 0x202028, 0, 0.24, 0);
    box(g, 0.8, 0.16, 0.8, 0x262630, 0, 0.40, 0);
    // tall-backed stone throne on the dais
    box(g, 0.64, 0.12, 0.64, 0x34343e, 0, 0.52, 0);
    box(g, 0.58, 0.1, 0.58, 0x3a3a44, 0, 0.6, 0);
    box(g, 0.16, 0.7, 0.58, 0x34343e, 0, 0.98, -0.25);
    box(g, 0.1, 0.36, 0.58, 0x3a3a44, -0.3, 0.8, 0);
    box(g, 0.1, 0.36, 0.58, 0x3a3a44, 0.3, 0.8, 0);
    // four purple spires (stacked cones, emissive), different heights at the corners
    const spireMat = new THREE.MeshStandardMaterial({ color: 0x6a3fa0, emissive: 0x2a1050, emissiveIntensity: 0.7, flatShading: true });
    disposables.push(spireMat);
    const spires = [[0.6, 0.6, 1.1], [-0.6, 0.6, 0.8], [0.6, -0.6, 1.3], [-0.6, -0.6, 0.95]];
    for (const [sx, sz, totalH] of spires) {
      let baseY = 0.48;
      for (let s = 0; s < 3; s += 1) {
        const h = totalH * (0.5 - s * 0.12);
        const r = 0.16 - s * 0.04;
        const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), spireMat);
        c.position.set(sx, baseY + h / 2, sz); g.add(c); disposables.push(c);
        baseY += h * 0.85;
      }
    }
    // ring of floating dark shards, lifted above the ground
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const sx = Math.cos(a) * 0.85, sz = Math.sin(a) * 0.85;
      const lift = 0.2 + (i % 3) * 0.12;
      const shard = box(g, 0.1, 0.18, 0.06, 0x2a2a34, sx, lift, sz);
      shard.rotation.y = -a;
      shard.rotation.z = 0.3;
    }
    // emissive violet orb hovering above the throne
    const orbMat = new THREE.MeshStandardMaterial({ color: 0xa060ff, emissive: 0xa060ff, emissiveIntensity: 1.0, flatShading: true });
    disposables.push(orbMat);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), orbMat);
    orb.position.set(0, 1.6, 0); g.add(orb); disposables.push(orb);
  }

  return group;
}

export default buildWorldLandmarks;
