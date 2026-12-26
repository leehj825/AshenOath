// 코드에서 짓는 15관절 인물: 각 관절에 원시 형태를 걸어서 src/core/mocap.js 클립이 그대로 구동한다.
// look.head = { w, h, d, jaw, brow, nose, ears, hair } 로 두개골 박스 크기·턱·눈썹·코·귀·머리카락을 바꾼다.
// 기본값 { w:1, h:1, d:1, jaw:false, brow:true, nose:'small', ears:'none', hair:'cap' } 은 기존 박스 머리를 그대로 재현한다.
import * as THREE from 'three';
import { BONES, PARENT } from './rig.js';
import { add, box, cone, cylinder, sphere, PAL } from '../unitParts.js';

const DIMS = {
  ankle: 0.1, shin: 0.34, thigh: 0.34, pelvisDrop: 0.06, pelvisHalf: 0.11, waist: 0.06, chest: 0.36, neck: 0.07,
  shoulderHalf: 0.21, upper: 0.27, fore: 0.24, headR: 0.17, handR: 0.075, footLen: 0.24, footW: 0.14, footH: 0.1,
};
const R = { pelvis: 0.12, torso: 0.17, chestX: 0.2, neck: 0.06, shoulder: 0.09, upperArm: 0.088, forearm: 0.075, thigh: 0.115, shin: 0.095 };
export const CHIBI = {
  shin: 0.7, thigh: 0.7, upper: 0.7, fore: 0.7,
  headR: 0.21, handR: 0.095,
  footLen: 1.25, footW: 1.25, footH: 1.25,
  thighR: 1.4, shinR: 1.4, upperArmR: 1.4, forearmR: 1.4,
};
const Y = new THREE.Vector3(0, 1, 0);

export function buildFigure(look = {}) {
  const D = { ...DIMS };
  if (look.chibi) {
    D.shin *= CHIBI.shin; D.thigh *= CHIBI.thigh; D.upper *= CHIBI.upper; D.fore *= CHIBI.fore;
    D.headR = CHIBI.headR; D.handR = CHIBI.handR;
    D.footLen *= CHIBI.footLen; D.footW *= CHIBI.footW; D.footH *= CHIBI.footH;
  }
  Object.assign(D, look.dims);
  const radii = look.chibi
    ? { ...R, thigh: R.thigh * CHIBI.thighR, shin: R.shin * CHIBI.shinR, upperArm: R.upperArm * CHIBI.upperArmR, forearm: R.forearm * CHIBI.forearmR }
    : R;
  const C = { body: 0x6a7a90, legs: 0x4a3a2a, skin: PAL.skin, shoes: 0x2e241c, hair: PAL.hairBrown, ...look.colours };

  const ankle = D.ankle, kneeY = ankle + D.shin, hipY = kneeY + D.thigh;
  const hipsY = hipY + D.pelvisDrop, torsoY = hipsY + D.waist, neckBase = torsoY + D.chest;
  const elbowY = neckBase - D.upper, wristY = elbowY - D.fore;

  // 절대 휴식 좌표 (Left = +x, 바라보는 방향 +z). 각 관절을 절대값으로 잡았다가 상대 offset 으로 바꾼다.
  const joints = { hips: [0, hipsY, 0], torso: [0, torsoY, 0], head: [0, neckBase, 0] };
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    joints['hip' + s] = [sx * D.pelvisHalf, hipY, 0];
    joints['knee' + s] = [sx * D.pelvisHalf, kneeY, 0];
    joints['ank' + s] = [sx * D.pelvisHalf, ankle, 0];
    joints['sh' + s] = [sx * D.shoulderHalf, neckBase, 0];
    joints['el' + s] = [sx * D.shoulderHalf, elbowY, 0];
    joints['wr' + s] = [sx * D.shoulderHalf, wristY, 0];
  }

  const root = new THREE.Group();
  const j = {};
  for (const b of BONES) { j[b] = new THREE.Group(); j[b].name = b; }
  for (const b of BONES) {
    const p = PARENT[b];
    if (p) { j[b].position.set(joints[b][0] - joints[p][0], joints[b][1] - joints[p][1], joints[b][2] - joints[p][2]); j[p].add(j[b]); }
    else { j[b].position.fromArray(joints[b]); root.add(j[b]); }
  }

  // 부모 관절에서 자식 관절까지 원기둥을 매운다 (가벼운 타퍼: 아래가 두꺼움).
  const bone = (parent, child, r, color, taper = 0.78) => {
    const dir = child.position.clone(), h = dir.length();
    if (h < 1e-6) return;
    const m = add(parent, cylinder(taper * r, r, h, 8), color, dir.x / 2, dir.y / 2, dir.z / 2);
    m.quaternion.setFromUnitVectors(Y, dir.normalize());
  };

  // 몸통과 골반
  bone(j.hips, j.torso, radii.torso, C.body, 0.85);
  for (const s of ['L', 'R']) {
    bone(j.hips, j['hip' + s], radii.pelvis, C.legs, 0.85);
    bone(j['hip' + s], j['knee' + s], radii.thigh, C.legs, 0.82);
    bone(j['knee' + s], j['ank' + s], radii.shin, C.legs, 0.78);
    bone(j.torso, j['sh' + s], radii.shoulder, C.body, 0.85);
    bone(j['sh' + s], j['el' + s], radii.upperArm, C.body, 0.8);
    bone(j['el' + s], j['wr' + s], radii.forearm, C.body, 0.75);
  }

  // 흉부(어깨 기저부에서 목 기저부까지), 목, 머리
  add(j.torso, box(radii.chestX * 2, D.chest, radii.chestX * 1.6), C.body, 0, D.chest / 2, 0);
  add(j.head, cylinder(radii.neck, radii.neck, D.neck, 6), C.body, 0, D.neck / 2, 0);
  const headTop = neckBase + D.neck + 2 * D.headR;
  const s = D.headR / 0.17, hy = D.neck + D.headR;
  add(j.head, box(0.24 * s, 0.25 * s, 0.24 * s), C.skin, 0, hy, 0);
  add(j.head, box(0.26 * s, 0.08 * s, 0.26 * s), C.hair, 0, hy + 0.135 * s, 0);
  add(j.head, box(0.26 * s, 0.25 * s, 0.08 * s), C.hair, 0, hy, -0.09 * s);
  for (const sd of [1, -1]) add(j.head, box(0.06 * s, 0.18 * s, 0.22 * s), C.hair, 0.1 * s * sd, hy, -0.02 * s);
  add(j.head, box(0.05 * s, 0.08 * s, 0.06 * s), C.skin, 0, hy - 0.01 * s, 0.135 * s);
  add(j.head, box(0.18 * s, 0.05 * s, 0.06 * s), C.hair, 0, hy + 0.05 * s, 0.135 * s);
  add(j.head, box(0.045 * s, 0.03 * s, 0.03 * s), PAL.eye, 0.055 * s, hy + 0.01 * s, 0.135 * s);
  add(j.head, box(0.045 * s, 0.03 * s, 0.03 * s), PAL.eye, -0.055 * s, hy + 0.01 * s, 0.135 * s);

  // 손과 발
  for (const s of ['L', 'R']) {
    add(j['wr' + s], sphere(D.handR), C.skin, 0, -D.handR * 0.7, 0);
    const fl = D.footLen, fw = D.footW, fh = D.footH;
    add(j['ank' + s], box(fw, fh, fl), C.shoes, 0, -fh / 2, fl / 2 - 0.04);
  }

  look.gear?.(j, D, C);
  return { root, hips: j.hips, j, hipsRest: joints.hips[1], dims: D, headTop };
}
