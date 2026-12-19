// 로우폴리 유닛 파트 헬퍼 (캐시된 기하/재질 + add / team ring)
import * as THREE from 'three';

const geoCache = {};
function cached(key, factory) {
  if (!geoCache[key]) geoCache[key] = factory();
  return geoCache[key];
}

export function box(w, h, d) {
  return cached(`box ${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
}
export function cone(r, h, seg = 5) {
  return cached(`cone ${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg));
}
export function cylinder(rt, rb, h, seg = 6) {
  return cached(`cyl ${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
}
export function sphere(r, seg = 0) {
  return cached(`sphere ${r},${seg}`, () => new THREE.IcosahedronGeometry(r, seg));
}
export function torus(r, tube, rs = 6, ts = 16, arc = Math.PI * 2) {
  return cached(`torus ${r},${tube},${rs},${ts},${arc}`, () => new THREE.TorusGeometry(r, tube, rs, ts, arc));
}

const matCache = new Map();
function mat(color) {
  let m = matCache.get(color);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, flatShading: true });
    matCache.set(color, m);
  }
  return m;
}

export function add(group, geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(geo, mat(color));
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  group.add(mesh);
  return mesh;
}

export const TEAM_RING = Object.freeze({ player: 0xffd84a, enemy: 0xff4a4a });

export function addTeamRing(group, team) {
  const ring = add(group, torus(0.38, 0.04), TEAM_RING[team] ?? TEAM_RING.enemy, 0, 0.03, 0, -Math.PI / 2);
  ring.userData.ring = true;
  return ring;
}

export function shade(color, f) {
  return new THREE.Color(color).multiplyScalar(f).getHex();
}
