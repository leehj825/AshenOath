// 로우폴리 늑대 리그 (몸체만): buildWolf -> {root, parts, clips, pose}
import * as THREE from 'three';
import { add, box, cone, cylinder, shade, PAL } from '../unitParts.js';

export const CLIPS = ['idle', 'run', 'bite', 'hit', 'die'];

export function buildWolf(colour = 0x6a5a4a) {
  const belly = shade(colour, 1.5);
  const dark = shade(colour, 0.45);
  const root = new THREE.Group();
  root.name = 'wolf';
  const parts = {};

  function part(parent, name, px, py, pz, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(px, py, pz);
    g.rotation.set(rx, ry, rz);
    g.userData.rest = { px, py, pz, rx, ry, rz };
    parent.add(g);
    parts[name] = g;
    return g;
  }

  // 몸통 (후방 힙 중심, 토르소 중심 높이 0.4: 다리 짧아짐)
  part(root, 'body', 0, 0.4, 0);
  add(parts.body, box(0.38, 0.36, 0.7), colour, 0, 0, -0.1);
  add(parts.body, box(0.34, 0.22, 0.4), belly, 0, -0.12, -0.1);

  // 앞가슴 (어깨)
  part(parts.body, 'chest', 0, 0.08, 0.34);
  add(parts.chest, box(0.36, 0.32, 0.28), colour, 0, 0, 0);
  add(parts.chest, box(0.26, 0.16, 0.2), belly, 0, -0.1, 0.02);

  // 머리 (목): 큼직하고 둥근 머리, 짧은 주둥이
  part(parts.chest, 'head', 0, 0.14, 0.3);
  add(parts.head, box(0.34, 0.32, 0.34), colour, 0, 0, 0);
  add(parts.head, cone(0.15, 0.26, 4), colour, 0, 0, 0.28, Math.PI / 2, 0, 0);
  add(parts.head, box(0.22, 0.13, 0.2), belly, 0, -0.07, 0.32);
  // 눈 (노란 발광)
  add(parts.head, cone(0.04, 0.06, 4), 0xffd020, 0.1, 0.06, 0.17);
  add(parts.head, cone(0.04, 0.06, 4), 0xffd020, -0.1, 0.06, 0.17);

  // 턱 (hinge)
  part(parts.head, 'jaw', 0, -0.12, 0.22);
  add(parts.jaw, box(0.22, 0.07, 0.24), colour, 0, 0, 0.1);
  add(parts.jaw, box(0.18, 0.05, 0.14), PAL.white, 0, 0.02, 0.2);

  // 귀 (짙은 색)
  part(parts.head, 'earL', 0.11, 0.18, -0.04);
  add(parts.earL, cone(0.07, 0.22, 3), dark, 0, 0, 0);
  part(parts.head, 'earR', -0.11, 0.18, -0.04);
  add(parts.earR, cone(0.07, 0.22, 3), dark, 0, 0, 0);

  // 꼬리 (꼬리 기저, 끝이 짙음)
  part(parts.body, 'tail', 0, 0.04, -0.44);
  add(parts.tail, cylinder(0.05, 0.08, 0.34, 6), colour, 0, 0.12, -0.1, 0, 0, -0.5);
  add(parts.tail, cone(0.07, 0.12, 5), dark, 0, 0.26, -0.22, 0, 0, -0.5);

  // 앞다리 (어깨): 짧고 굵음
  part(parts.chest, 'legFL', 0.13, -0.22, 0.24);
  add(parts.legFL, cylinder(0.078, 0.065, 0.3, 6), colour, 0, -0.13, 0);
  part(parts.chest, 'legFR', -0.13, -0.22, 0.24);
  add(parts.legFR, cylinder(0.078, 0.065, 0.3, 6), colour, 0, -0.13, 0);

  // 뒷다리 (힙): 짧고 굵음
  part(parts.body, 'legBL', 0.14, -0.22, -0.32);
  add(parts.legBL, cylinder(0.091, 0.078, 0.3, 6), colour, 0, -0.13, 0);
  part(parts.body, 'legBR', -0.14, -0.22, -0.32);
  add(parts.legBR, cylinder(0.091, 0.078, 0.3, 6), colour, 0, -0.13, 0);

  return { root, parts, clips: CLIPS, pose: makeWolfPose(root, parts) };
}

export function makeWolfPose(root, parts) {
  return function pose(name, t) {
    for (const k in parts) {
      const r = parts[k].userData.rest;
      parts[k].position.set(r.px, r.py, r.pz);
      parts[k].rotation.set(r.rx, r.ry, r.rz);
    }
    root.rotation.set(0, 0, 0);
    if (name === 'idle') {
      const bob = Math.sin(t * 2) * 0.04;
      parts.body.position.y += bob;
      parts.chest.position.y += bob;
      parts.head.position.y += Math.sin(t * 2 + 0.5) * 0.03;
      parts.tail.rotation.y = Math.sin(t * 2) * 0.3;
    } else if (name === 'run') {
      const g = Math.sin(t * 14) * 0.8;
      const g2 = Math.sin(t * 14 + Math.PI) * 0.8;
      parts.legFL.rotation.x = g;
      parts.legBR.rotation.x = g;
      parts.legFR.rotation.x = g2;
      parts.legBL.rotation.x = g2;
      parts.body.position.y = Math.abs(Math.sin(t * 14)) * 0.06;
      parts.tail.rotation.x = 0.5;
    } else if (name === 'bite') {
      // 0.7s 돌격: 머리·가슴 전방/하강, 턱은 벌어졌다 꾹 닫힘
      const L = Math.sin(Math.min(t / 0.7, 1) * Math.PI);
      parts.chest.position.z += L * 0.22;
      parts.chest.position.y -= L * 0.1;
      parts.head.position.z += L * 0.2;
      parts.head.position.y -= L * 0.08;
      parts.jaw.rotation.x = t < 0.45 ? Math.sin(t / 0.45 * Math.PI / 2) * 0.5 : 0;
    } else if (name === 'hit') {
      // 0.4s 격돌 후 복귀: 몸체 뒤로, 머리 위로
      const F = t < 0.4 ? Math.sin(t / 0.4 * Math.PI) : 0;
      parts.body.position.z -= F * 0.16;
      parts.head.position.y += F * 0.12;
    } else if (name === 'die') {
      // 0.9s 좌방추상 후 고정: root 옆으로, 몸체 하강
      const p = Math.min(t / 0.9, 1);
      root.rotation.z = p * Math.PI / 2;
      parts.body.position.y -= p * 0.3;
      parts.chest.position.y -= p * 0.1;
    }
  };
}
