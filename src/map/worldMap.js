// 5권역 디오라마 노드 맵 & 이동/안개 해제 연출

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from '../config.js';
import { ZONES } from '../entities/zones.js';
import { isNodeAvailable, nodeId, nodeAt, partyPosition } from '../core/campaign.js';
import { buildFigure } from '../entities/rig/figure.js';
import { createHeroFigure } from '../entities/heroModels.js';
import { compile, sample } from '../core/mocap.js';
import CLIPS from '../data/clips.js';
import { LOOKS } from '../entities/rig/looks.js';
import { lookForMember } from '../entities/partyLook.js';
import { buildWorldIsland, islandHeight } from './worldIsland.js';
import { buildWorldProps } from './worldProps.js';
import { buildWorldLandmarks } from './worldLandmarks.js';
import { buildWorldFeatures } from './worldFeatures.js';
import { buildWorldTrees } from './worldTrees.js';
import { buildWorldCoast } from './worldCoast.js';
import { getIsland } from './island/index.js';
import { openQuests } from '../story/sideQuests.js';
import { MODEL_NODES, MODEL_LABELS, MODEL_ENDLESS, at, NODE_DIST, pointOnRoad } from './worldModelLayout.js';
import { WORLD_SCALE as K, WORLD_CZ, ENDLESS_POS, nodePosition, bannerPosition, RIVER_PATH, LAVA_PATH, polyDist, roadDist, nearestNodeDist, nearestLandmarkDist } from './worldLayout.js';

const PARTY_LOOKS = ['warrior', 'archer', 'mage', 'cleric'];
const PARTY_HEIGHT = 0.7;
const PARTY_SPACING = 0.5;
const MODEL_PARTY_SCALE = 1.6;
const MODEL_PARTY_GAP = 0.85; // 한 줄로 걸을 때 앞사람과의 간격
const MODEL_STOP_SHORT = 1.6; // 노드 구조물 앞에서 멈추는 거리
const MODEL_WALK_MAX = 4; // 긴 길도 이 시간(초) 안에 걷는다
const PARTY_FRONT_Z = 1.5; // 노드 구조물에 가리지 않게 앞에 선다
const WALK_SPEED = 5; // party 이동 속도(초당 세계 단위)
const partyClips = compile(CLIPS);

// 파티 동작: 이동 중에는 전투와 같은 달리기, 멈추면 각자의 대기 자세. 발이 맞지 않게 시간을 어긋나게 한다.
export function animateParty(party, time, running) {
  party.children.forEach((child, i) => {
    const { rig, idle } = child.userData;
    if (rig) sample(partyClips, rig, running ? 'run' : idle, time + i * 0.17);
  });
}

// 하늘·구름(207d): 따뜻한 저녁 하늘. CONFIG에 없는 수치라 모듈 상수로 둔다
const SKY_RADIUS = 100; // 카메라 far(160) 안에 들어가는 돔 반경
const SKY_HORIZON = 0xf2c9a0; // 지평선 따뜻한 황혼 (안개 색과 일치)
const SKY_TOP = 0x6e9fd8; // 천정 파랑
const SKY_SUN = 0xffa050; // 태양 쪽으로 물드는 주황
const CLOUD_COUNT = 8;
const CLOUD_DRIFT = 0.35; // 구름 이동 속도(초당 월드 단위)
const CLOUD_WRAP = 55; // 이 x를 넘으면 반대편에서 다시 등장
const CLOUD_Y_MIN = 22; // 구름 최저 높이
const CLOUD_Y_MAX = 30; // 구름 최고 높이

// 인트로·분위기(207g): 카메라 글라이드와 파티클/새 수치
const INTRO_DUR = 1.2; // 글라이드 지속(초)
const INTRO_ZOOM = 1.55; // 시작 배율 배수(클수록 멀리)
const INTRO_LIFT = 1.5; // 시작 높이 배수
const INTRO_PUSH = 1.3; // 시작 앞쪽 거리 배수
const PARTICLE_COUNT = 36; // Points 개수(불꽃+먼지 합계)
const EMBER_COUNT = 14; // 용암 불꽃 개수
const EMBER_RISE = 0.9; // 불꽃 상승 속도
const MOTE_RISE = 0.25; // 먼지 상승 속도
const EMBER_Y_MAX = 4.5; // 불꽃 상한 높이(넘으면 아래로 랩)
const MOTE_Y_MAX = 3; // 먼지 상한 높이
const BIRD_COUNT = 4; // 새 마리 수
const BIRD_Y = 14; // 새 비행 높이
const BIRD_WING = 0.9; // 날개 길이

void CONFIG;

// 상태 마커(207f): 노드 상태 링/마커 수치
const MARKER_BASE_Y = 0.12; // 상태 마커 기본 높이
const MARKER_BOB = 0.12; // 사용 가능 노드 마커 bob 진폭
const BOSS_RING_SCALE = 1.35; // 보스 노드 링 배율

function makeLabel(text, bg = '#3a3028') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  // 간판 바탕(불투명 판 + 테두리) — 3D 리본과 겹치지 않도록 글자와 같은 캔버스에 그린다
  ctx.fillStyle = 'rgba(20,16,12,0.78)';
  ctx.fillRect?.(8, 20, 496, 88);
  ctx.fillStyle = bg;
  ctx.fillRect?.(14, 26, 484, 76);
  ctx.strokeStyle = '#e8d9a8';
  ctx.lineWidth = 4;
  ctx.strokeRect?.(14, 26, 484, 76);
  ctx.font = 'bold 54px sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(0,0,0,0.95)';
  ctx.lineJoin = 'round';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText?.(text, 256, 66);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 256, 66);
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false }));
  sprite.renderOrder = 20;
  sprite.scale.set(5.2, 1.3, 1);
  sprite.userData._texture = texture;
  return sprite;
}

const ZONE_RIBBON_COLORS = [0x6b5f55, 0x3f5a35, 0x4a5560, 0x7a4a3a, 0x3a2f45];

function brighten(hex, factor) {
  const c = new THREE.Color(hex);
  const r = Math.round(Math.min(1, c.r * factor) * 255);
  const g = Math.round(Math.min(1, c.g * factor) * 255);
  const b = Math.round(Math.min(1, c.b * factor) * 255);
  return (r << 16) | (g << 8) | b;
}

function makeBanner(zi, x, y, z, disposables) {
  const g = new THREE.Group();
  g.name = 'banner-' + zi;
  g.position.set(x, 0, z);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x4a3524, flatShading: true });
  const capMat = new THREE.MeshStandardMaterial({ color: brighten(ZONE_RIBBON_COLORS[zi] ?? 0x6b5f55, 1.6), flatShading: true });
  const poleGeo = new THREE.BoxGeometry(0.14, y + 0.4, 0.14);
  const poleL = new THREE.Mesh(poleGeo, poleMat);
  poleL.position.set(-2.5, (y - 0.4) / 2 - 0.2, -0.1);
  g.add(poleL);
  const poleR = new THREE.Mesh(poleGeo, poleMat);
  poleR.position.set(2.5, (y - 0.4) / 2 - 0.2, -0.1);
  g.add(poleR);
  const beamGeo = new THREE.BoxGeometry(5.4, 0.12, 0.12);
  const beam = new THREE.Mesh(beamGeo, capMat);
  beam.position.set(0, y + 0.75, -0.1);
  g.add(beam);
  disposables.push(poleL, poleR, beam, poleMat, capMat, poleGeo, beamGeo);
  return g;
}

function makeNodeGeo() {
  return new THREE.CylinderGeometry(0.75, 0.85, 0.18, 10);
}

function makeNode(zi, ni, type, x, z, cleared, ground = 0) {
  const node = new THREE.Mesh(makeNodeGeo(), new THREE.MeshStandardMaterial({ color: 0x55555c, flatShading: true }));
  const y = cleared ? 0.35 : 0.3;
  node.position.set(x, ground + y, z);
  node.userData = { zoneIndex: zi, nodeIndex: ni, baseY: ground + y, ground, type, isBoss: type === 'boss', cleared: !!cleared };
  const padTop = 0.09;
  const child = (geo, color, px, py, pz, rotX, rotZ) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true }));
    m.position.set(px, py, pz);
    if (rotX) m.rotation.x = rotX;
    if (rotZ) m.rotation.z = rotZ;
    m.userData = { zoneIndex: zi, nodeIndex: ni };
    node.add(m);
  };
  if (type === 'boss') {
    child(new THREE.BoxGeometry(0.7, 0.3, 0.7), 0x3a3a42, 0, padTop + 0.15, 0);
    child(new THREE.BoxGeometry(0.55, 0.3, 0.55), 0x33333a, 0, padTop + 0.45, 0);
    child(new THREE.BoxGeometry(0.4, 0.3, 0.4), 0x2a2a30, 0, padTop + 0.75, 0);
    for (const [cx, cz] of [[0.15, 0.15], [-0.15, 0.15], [0.15, -0.15], [-0.15, -0.15]]) {
      child(new THREE.BoxGeometry(0.1, 0.12, 0.1), 0x22222a, cx, padTop + 0.96, cz);
    }
    child(new THREE.BoxGeometry(0.08, 0.08, 0.03), 0xff2020, 0.12, padTop + 0.6, 0.25);
    child(new THREE.BoxGeometry(0.08, 0.08, 0.03), 0xff2020, -0.12, padTop + 0.6, 0.25);
    child(new THREE.BoxGeometry(0.16, 0.16, 0.14), 0xd0c8b0, 0, padTop + 1.06, 0);
  } else if (type === 'camp') {
    child(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), 0x5a3a22, 0.18, padTop + 0.05, 0, Math.PI / 2);
    child(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), 0x5a3a22, -0.18, padTop + 0.05, 0, Math.PI / 2);
    child(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), 0x5a3a22, 0, padTop + 0.05, 0.18, 0, Math.PI / 2);
    child(new THREE.ConeGeometry(0.18, 0.4, 4), 0xffa030, 0, padTop + 0.2, 0);
    child(new THREE.ConeGeometry(0.55, 0.6, 4), 0x3a4a5a, 0.1, padTop + 0.3, -0.3);
  } else {
    child(new THREE.ConeGeometry(0.5, 0.7, 4), 0x6a2a2a, 0, padTop + 0.35, 0);
    child(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 5), 0x8a8a92, 0.35, padTop + 0.5, 0, Math.PI / 7);
    child(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 5), 0x8a8a92, -0.35, padTop + 0.5, 0, -Math.PI / 7);
    child(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 5), 0x6a4a2a, 0, padTop + 0.6, 0.35);
    child(new THREE.BoxGeometry(0.35, 0.25, 0.02), 0x4f8a2a, 0, padTop + 1.05, 0.35);
  }
  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0x000000, emissiveIntensity: 0, flatShading: true, transparent: true, opacity: 0.6 }),
  );
  glow.name = 'nodeGlow';
  glow.position.set(0, -y, 0);
  glow.userData = { zoneIndex: zi, nodeIndex: ni };
  node.add(glow);
  // 상태 링(207f): 기본 dim 회색, 상태 루프에서 색 지정
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x55555c,
    roughness: 0.6,
    metalness: 0.2,
    emissive: 0x000000,
    emissiveIntensity: 0.4,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.07, 8, 32), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, -y + 0.06, 0);
  ring.userData = { zoneIndex: zi, nodeIndex: ni, baseScale: type === 'boss' ? BOSS_RING_SCALE : 1 };
  ring.scale.setScalar(ring.userData.baseScale);
  node.add(ring);
  node.userData.ring = ring;
  // 상태 마커 그룹(207f): 깃발(청소)/다이아몬드(사용 가능)/자물쇠(잠금)
  const childM = (geo, mat, px, py, pz, parent) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.userData = { zoneIndex: zi, nodeIndex: ni };
    parent.add(m);
    return m;
  };
  const mkGroup = (x, z, top) => {
    const g = new THREE.Group();
    g.position.set(x, top, z);
    g.visible = false;
    g.userData.baseY = top;
    node.add(g);
    return g;
  };
  const topY = type === 'boss' ? padTop + 1.2 : padTop + 1.1;
  const flagMat = new THREE.MeshStandardMaterial({ color: 0x2fa84f, roughness: 0.5, emissive: 0x0d5a1f, emissiveIntensity: 0.5 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x9a7a4a, roughness: 0.7 });
  const nodeFlag = mkGroup(0.55, 0.35, topY);
  childM(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), poleMat, 0, 0.275, 0, nodeFlag);
  childM(new THREE.BoxGeometry(0.28, 0.18, 0.02), flagMat, 0.15, 0.46, 0, nodeFlag);
  const availMat = new THREE.MeshStandardMaterial({ color: 0xffd84a, roughness: 0.35, emissive: 0xffb800, emissiveIntensity: 0.9 });
  const nodeCurrent = mkGroup(0, 0, topY + 0.15);
  childM(new THREE.OctahedronGeometry(0.17, 0), availMat, 0, 0, 0, nodeCurrent);
  const lockMat = new THREE.MeshStandardMaterial({ color: 0x8a8f9a, roughness: 0.45, metalness: 0.6, emissive: 0x222222, emissiveIntensity: 0.3 });
  const nodeLock = mkGroup(0.55, 0.35, topY);
  childM(new THREE.BoxGeometry(0.2, 0.17, 0.07), lockMat, 0, 0.085, 0, nodeLock);
  childM(new THREE.TorusGeometry(0.085, 0.022, 6, 12, Math.PI), lockMat, 0, 0.17, 0, nodeLock);
  node.userData.nodeFlag = nodeFlag;
  node.userData.nodeCurrent = nodeCurrent;
  node.userData.nodeLock = nodeLock;
  return node;
}

function makeEndlessNode(x, z, ground = 0) {
  const mesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.8),
    new THREE.MeshStandardMaterial({ color: 0xb070ff, flatShading: true }),
  );
  mesh.position.set(x, ground + 0.3, z);
  mesh.userData = { endless: true, baseY: ground + 0.3, ground };
  return mesh;
}

function buildRoad(from, to, disposables, heightAt = islandHeight) {
  const g = new THREE.Group();
  g.name = 'road';
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const len = Math.hypot(dx, dz);
  const dirx = len > 0 ? dx / len : 0;
  const dirz = len > 0 ? dz / len : 1;
  const perpx = -dirz;
  const perpz = dirx;
  // 결정적 오프셋: 끝점 좌표 해시로 중간점을 옆으로 꺾어 완만한 곡선을 만든다
  const hash = Math.sin(from.x * 12.9898 + from.z * 78.233 + to.x * 37.719 + to.z * 11.13) * 43758.5453;
  const bend = ((hash - Math.floor(hash)) - 0.5) * 1.2;
  const mx = (from.x + to.x) / 2 + perpx * bend;
  const mz = (from.z + to.z) / 2 + perpz * bend;
  const segs = Math.max(3, Math.round(len / 0.5));
  for (let i = 0; i < segs; i += 1) {
    const t = (i + 0.5) / segs;
    // 2차 베지에: 양끝은 노드, 중간점은 꺾인 지점
    const cx = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * mx + t * t * to.x;
    const cz = (1 - t) * (1 - t) * from.z + 2 * (1 - t) * t * mz + t * t * to.z;
    const edgeY = heightAt(cx, cz) ?? 0;
    // 중간에서 넓고 노드 쪽에서 좁은 너비
    const width = 0.34 + Math.sin(t * Math.PI) * 0.14;
    const segLen = len / segs + 0.08;
    // 중앙: 어두운 다짐 흙
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.55, 0.05, segLen),
      new THREE.MeshStandardMaterial({ color: 0x5e4c38, flatShading: true }),
    );
    seg.position.set(cx, edgeY + 0.04, cz);
    seg.rotation.y = Math.atan2(dx, dz);
    g.add(seg);
    disposables.push(seg);
    // 양쪽: 밝은 자갈
    for (const s of [-1, 1]) {
      const gravel = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.28, 0.04, segLen),
        new THREE.MeshStandardMaterial({ color: 0x9a8d74, flatShading: true }),
      );
      gravel.position.set(cx + perpx * (width * 0.38) * s, edgeY + 0.03, cz + perpz * (width * 0.38) * s);
      gravel.rotation.y = Math.atan2(dx, dz);
      g.add(gravel);
      disposables.push(gravel);
    }
    // 모서리 돌: 자갈 바깥에 띄엄띄엄
    if (i % 2 === 0) {
      for (const s of [-1, 1]) {
        const stone = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.07, 0.09),
          new THREE.MeshStandardMaterial({ color: 0x777780, flatShading: true }),
        );
        stone.position.set(cx + perpx * (width * 0.6) * s, edgeY + 0.03, cz + perpz * (width * 0.6) * s);
        g.add(stone);
        disposables.push(stone);
      }
    }
  }
  return g;
}

function buildMountain(x, z, h, disposables) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const shades = [0x4a5568, 0x55607a, 0x404a5c];
  const layers = h > 2.2 ? 3 : 2;
  for (let i = 0; i < layers; i += 1) {
    const f = 1 - i / layers;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.2 * f, h * (1.4 / layers), 6),
      new THREE.MeshStandardMaterial({ color: shades[i % shades.length], flatShading: true }),
    );
    cone.position.y = (h * i) / layers + (h / layers) * 0.7;
    g.add(cone);
    disposables.push(cone);
  }
  if (h > 2.2) {
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.4, 0.5, 6),
      new THREE.MeshStandardMaterial({ color: 0xe8ecf4, flatShading: true }),
    );
    cap.position.y = h + 0.1;
    g.add(cap);
    disposables.push(cap);
  }
  return g;
}

function buildMountains(disposables) {
  const g = new THREE.Group();
  g.name = 'worldMountains';
  // 섬 가장자리 쪽(뒤·양옆)의 육지에서, 노드·지표·강에서 떨어진 곳에만 산을 세운다
  const placed = [];
  for (let k = 0; k < 3000 && placed.length < 24; k += 1) {
    const hs = (n) => { const v = Math.sin(k * n) * 43758.5453; return v - Math.floor(v); };
    const a = hs(12.9898) * Math.PI * 2;
    const rr = 0.55 + hs(78.233) * 0.45;
    const x = Math.cos(a) * 14.2 * K * rr;
    const z = WORLD_CZ + Math.sin(a) * 7.2 * K * rr;
    const h0 = islandHeight(x, z);
    if (h0 === null || h0 < 0) continue;
    if (z > 2.5 * K && Math.abs(x) < 11 * K) continue;
    if (nearestNodeDist(x, z) < 2.2 || nearestLandmarkDist(x, z) < 2.6 || roadDist(x, z) < 1.3) continue;
    if (polyDist(x, z, RIVER_PATH) < 1.8 || polyDist(x, z, LAVA_PATH) < 1.8) continue;
    if (placed.some(p => Math.hypot(p[0] - x, p[1] - z) < 3.2)) continue;
    placed.push([x, z, h0]);
  }
  placed.forEach(([x, z, h0], i) => {
    const m = buildMountain(x, z, 1.5 + ((i * 37) % 11) * 0.2, disposables);
    m.position.y = h0;
    m.scale.setScalar(0.75);
    g.add(m);
  });
  return g;
}

function clearAll(scene, group, disposables) {
  if (group) scene.remove(group);
  for (const obj of disposables) {
    obj.geometry?.dispose();
    if (obj.material) {
      obj.material.map?.dispose();
      obj.material.dispose();
    }
  }
  disposables.length = 0;
}

// 하늘 돔: 지평선 황혼 -> 천정 파랑 그라데이션, 태양 쪽으로 주황 틴트
function buildSkyDome(disposables, sunDir) {
  const geo = new THREE.SphereGeometry(SKY_RADIUS, 24, 16);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const horizon = new THREE.Color(SKY_HORIZON);
  const top = new THREE.Color(SKY_TOP);
  const sunTint = new THREE.Color(SKY_SUN);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
    const t = THREE.MathUtils.clamp(v.y * 1.4, 0, 1);
    const c = horizon.clone().lerp(top, t);
    const facing = Math.max(0, v.dot(sunDir));
    if (facing > 0) c.lerp(sunTint, Math.pow(facing, 2) * 0.55 * (1 - t * 0.5));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
  const dome = new THREE.Mesh(geo, mat);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  disposables.push(dome);
  return dome;
}

// 구름: 합친 구(merged spheres)의 반투명 흰색 뭉치, 높은 곳에서 천천히 드리프트
function buildClouds(disposables, cloudMeshes) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, fog: false, depthWrite: false });
  const puffs = [];
  for (let i = 0; i < CLOUD_COUNT; i += 1) {
    const parts = [];
    const count = 3 + (i % 3);
    for (let j = 0; j < count; j += 1) {
      const r = 1.4 + ((i * 7 + j * 3) % 5) * 0.35;
      const g = new THREE.IcosahedronGeometry(r, 0);
      g.translate((j - (count - 1) / 2) * 1.6, Math.sin(i * 3 + j * 2) * 0.25, ((i + j) % 3 - 1) * 0.7);
      parts.push(g);
    }
    const mesh = new THREE.Mesh(mergeGeometries(parts), mat);
    for (const p of parts) p.dispose();
    mesh.position.set(
      -CLOUD_WRAP + (i / CLOUD_COUNT) * CLOUD_WRAP * 2,
      CLOUD_Y_MIN + ((i * 13) % 9),
      -24 + ((i * 19) % 48),
    );
    mesh.scale.y = 0.55;
    mesh.renderOrder = -5;
    cloudMeshes.push(mesh);
    disposables.push(mesh);
    puffs.push(mesh);
  }
  return puffs;
}

export function createWorldMap(scene, api) {
  let group = null;
  const nodes = [];
  const bobbers = [];
  const glows = [];
  const rings = [];
  const markers = [];
  const disposables = [];
  let time = 0;
  let walk = null;
  let shown = false; // 월드맵을 보여주는 중
  let worldParty = null;
  let mistGroup = null;
  let coastRoot = null;
  const mistBoxes = [];
  const cloudMeshes = [];
  let prevFog = null;
  // 207g: 파티클/새 상태와 인트로 글라이드 상태(예약 → 첫 update에서 최종 상태 확정)
  let particleRoot = null;
  const birds = [];
  let intro = null; // { elapsed, fromOffset, fromZoom, toOffset, toZoom, toTarget }
  let introPending = false;
  let ground = () => 0; // 파티가 걷는 지면 높이(모델 지형일 때만 0이 아니다)
  if (api && typeof api.setView === 'function') {
    const cancelIntro = () => {
      if (!intro) return;
      const i = intro;
      intro = null;
      api.setView(i.toOffset);
      api.setZoom(i.toZoom);
      api.setTarget(i.toTarget.x, 0, i.toTarget.z);
    };
    window.addEventListener('pointerdown', cancelIntro);
    window.addEventListener('wheel', cancelIntro, { passive: true });
  }

  // 모델 길 위에 파티를 한 줄로 세운다. head는 선두의 길 위 거리.
  function placeOnRoad(party, head, backwards = false) {
    party.userData.head = head;
    party.children.forEach((child, i) => {
      const p = pointOnRoad(head + (backwards ? i : -i) * MODEL_PARTY_GAP);
      child.position.set(p.x, ground(p.x, p.z), p.z);
      child.rotation.y = Math.atan2(backwards ? -p.dx : p.dx, backwards ? -p.dz : p.dz);
    });
  }

  function buildParty(campaign) {
    let anchor = null;
    for (let i = campaign.cleared.length - 1; i >= 0; i -= 1) {
      const found = nodes.find(n => n.userData.zoneIndex !== undefined
        && nodeId(n.userData.zoneIndex, n.userData.nodeIndex) === campaign.cleared[i]);
      if (found) { anchor = found; break; }
    }
    if (!anchor) anchor = nodes[0];
    if (!anchor) return null;

    const standing = nodeAt(partyPosition(campaign));
    anchor = nodes.find(n => n.userData.zoneIndex === standing.zoneIndex && n.userData.nodeIndex === standing.nodeIndex) ?? anchor;

    const party = new THREE.Group();
    party.name = 'worldParty';
    const px = anchor.position.x;
    const pz = anchor.position.z + PARTY_FRONT_Z;
    const onRoad = !!getIsland();
    if (!onRoad) party.position.set(px, ground(px, pz), pz);

    const entries = (campaign.party ?? []).map((member) => ({ member, look: lookForMember(member) })).filter((e) => e.look);
    if (entries.length) {
      const offset = ((entries.length - 1) / 2) * PARTY_SPACING;
      for (let i = 0; i < entries.length; i += 1) {
        const hero = createHeroFigure(entries[i].member?.charId);
        const built = hero ?? buildFigure(entries[i].look);
        if (hero) built.root.scale.multiplyScalar(PARTY_HEIGHT / 1.05);
        else built.root.scale.setScalar(PARTY_HEIGHT / built.headTop);
        built.root.position.set(i * PARTY_SPACING - offset, 0, 0);
        built.root.userData = { ...built.root.userData, rig: built, idle: entries[i].look.idle };
        party.add(built.root);
        if (!hero) built.root.traverse((obj) => { if (obj.geometry) disposables.push(obj); });
      }
    } else {
      const fallback = PARTY_LOOKS.map((id) => LOOKS[id]).filter(Boolean);
      const offset = ((fallback.length - 1) / 2) * PARTY_SPACING;
      for (let i = 0; i < fallback.length; i += 1) {
        const built = buildFigure(fallback[i]);
        const scale = PARTY_HEIGHT / built.headTop;
        built.root.scale.setScalar(scale);
        built.root.position.set(i * PARTY_SPACING - offset, 0, 0);
        built.root.userData = { ...built.root.userData, rig: built, idle: fallback[i].idle };
        party.add(built.root);
        built.root.traverse((obj) => {
          if (obj.geometry) disposables.push(obj);
        });
      }
    }
    if (onRoad) {
      // 큰 섬에서는 파티가 묻히지 않게 키운다
      for (const child of party.children) child.scale.multiplyScalar(MODEL_PARTY_SCALE);
      const { zoneIndex, nodeIndex } = anchor.userData;
      placeOnRoad(party, NODE_DIST[zoneIndex * 3 + nodeIndex] - MODEL_STOP_SHORT);
    }
    return party;
  }

  function buildWorldMist(disposables) {
    const g = new THREE.Group();
    g.name = 'worldMist';
    const count = 18;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      let px = 0;
      let pz = WORLD_CZ;
      for (let step = 0; step < 90; step += 1) {
        const nx = px + Math.cos(angle) * 0.6;
        const nz = pz + Math.sin(angle) * 0.6;
        if (islandHeight(nx, nz) === null) break;
        px = nx;
        pz = nz;
      }
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(5, 0.04, 5),
        new THREE.MeshStandardMaterial({
          color: 0xcfe0f0,
          transparent: true,
          opacity: 0.025,
          depthWrite: false,
          flatShading: true,
        }),
      );
      box.position.set(px, -0.25, pz);
      box.userData.baseX = px;
      box.userData.dx = 0;
      g.add(box);
      mistBoxes.push(box);
      disposables.push(box);
    }
    return g;
  }

  // 모델 길을 따라 찍는 발자국 점
  function buildRoadDots(disposables) {
    const geo = new THREE.CircleGeometry(0.16, 8);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xf0ddb0, transparent: true, opacity: 0.75 });
    const spots = [];
    for (let d = NODE_DIST[0]; d < NODE_DIST[NODE_DIST.length - 1]; d += 0.8) {
      const p = pointOnRoad(d);
      if (!spots.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.6)) spots.push(p); // 되짚는 길은 한 번만
    }
    const dots = new THREE.InstancedMesh(geo, mat, spots.length);
    const m = new THREE.Matrix4();
    spots.forEach((p, i) => dots.setMatrixAt(i, m.makeTranslation(p.x, ground(p.x, p.z) + 0.15, p.z)));
    dots.name = 'worldRoadDots';
    disposables.push(dots);
    return dots;
  }

  function build(campaign) {
    clearAll(scene, group, disposables);
    nodes.length = 0;
    bobbers.length = 0;
    glows.length = 0;
    rings.length = 0;
    markers.length = 0;
    mistBoxes.length = 0;
    cloudMeshes.length = 0;
    group = new THREE.Group();
    group.name = 'worldMapDiorama';

    // 월드맵 전용 조명: 따뜻한 직사광 + 차가운 보조광 (group과 함께 제거된다)
    // 따뜻한 저각 저녁 태양(부드러운 긴 그림자 없이 조명만)
    const sun = new THREE.DirectionalLight(0xffb36b, 1.35);
    sun.position.set(-26, 9, 18);
    const sunDir = sun.position.clone().normalize();
    const fill = new THREE.HemisphereLight(0x7f96bd, 0x4a3a30, 0.4);
    group.add(sun, fill);
    group.add(buildSkyDome(disposables, sunDir));
    if (!getIsland()) group.add(...buildClouds(disposables, cloudMeshes));

    const model = getIsland();
    if (model) {
      walk = null;
      ground = (x, z) => model.height(x, z) ?? 0;
      group.add(model.object);
      // 코드 섬은 높은 해와 그림자로 계단 지형을 살린다
      sun.position.set(-20, 30, 16);
      sun.color.setHex(0xffe0b8);
      sun.intensity = 1.9;
      fill.intensity = 0.9;
      fill.color.setHex(0xbcd0ff);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 5, far: 90 });
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.04;
    } else {
      ground = () => 0;
      group.add(buildWorldIsland(disposables));
      group.add(buildWorldProps(disposables));
      group.add(buildWorldLandmarks(disposables));
      group.add(buildWorldFeatures(disposables));
      group.add(buildWorldTrees(disposables));
      coastRoot = buildWorldCoast(disposables);
      group.add(coastRoot);
      mistGroup = buildWorldMist(disposables);
      group.add(mistGroup);
    }

    if (model) group.add(buildRoadDots(disposables));

    const zoneNodesByZone = [];
    const roadsGroup = new THREE.Group();
    roadsGroup.name = 'worldRoads';
    group.add(roadsGroup);
    disposables.push(roadsGroup);

    for (let zi = 0; zi < ZONES.length; zi += 1) {
      const zoneNodes = [];
      for (let ni = 0; ni < ZONES[zi].nodes.length; ni += 1) {
        const type = ZONES[zi].nodes[ni];
        const [nx, nz] = model ? MODEL_NODES[zi][ni] : nodePosition(zi, ni);
        const node = makeNode(zi, ni, type, nx, nz, false, model ? ground(nx, nz) : 0);
        group.add(node);
        nodes.push(node);
        disposables.push(node);
        node.traverse((obj) => {
          if (obj !== node && obj.geometry) disposables.push(obj);
        });
        zoneNodes.push(node);
      }
      for (let i = 1; !model && i < zoneNodes.length; i += 1) {
        roadsGroup.add(buildRoad(zoneNodes[i - 1].position, zoneNodes[i].position, disposables, model?.height));
      }
      if (!model && zi > 0) {
        const prevBoss = nodes.find(n => n.userData.zoneIndex === zi - 1 && n.userData.isBoss);
        const first = nodes.find(n => n.userData.zoneIndex === zi && n.userData.nodeIndex === 0);
        if (prevBoss && first) {
          roadsGroup.add(buildRoad(prevBoss.position, first.position, disposables, model?.height));
        }
      }
      const [bx, bz] = model ? MODEL_LABELS[zi] : bannerPosition(zi);
      const sprite = makeLabel(ZONES[zi].name);
      sprite.position.set(bx, model ? ground(bx, bz) + 3 : 3.6, bz);
      if (model) sprite.scale.multiplyScalar(1.4);
      group.add(sprite);
      disposables.push(sprite);
      if (!model) {
        const banner = makeBanner(zi, bx, 3.6, bz, disposables);
        group.add(banner);
        disposables.push(banner);
      }
      zoneNodesByZone.push(zoneNodes);
    }

    if (!model) {
      const mtns = buildMountains(disposables);
      group.add(mtns);
      disposables.push(mtns);
    }

    for (const node of nodes) {
      const { zoneIndex, nodeIndex, isBoss } = node.userData;
      const id = nodeId(zoneIndex, nodeIndex);
      let color;
      const glow = node.getObjectByName('nodeGlow');
      const ring = node.userData.ring;
      const setRing = (hex, emissive, intensity) => {
        if (!ring) return;
        ring.material.color.setHex(hex);
        ring.material.emissive.setHex(emissive);
        ring.material.emissiveIntensity = intensity;
      };
      const setMarker = (key, on, bob) => {
        const g = node.userData[key];
        if (!g) return;
        g.visible = on;
        if (on && bob) markers.push({ group: g, baseY: g.userData.baseY });
      };
      if (campaign.cleared.includes(id)) {
        color = 0x4f7a3a;
        setRing(0x9ac23a, 0x6aa832, 0.7);
        setMarker('nodeFlag', true, false);
        if (glow) {
          glow.material.emissive.setHex(0x4f7a3a);
          glow.material.emissiveIntensity = 0.4;
          glow.material.color.setHex(0x4f7a3a);
          disposables.push(glow);
        }
      } else if (isNodeAvailable(campaign, zoneIndex, nodeIndex)) {
        color = 0xffd84a;
        node.userData.available = true;
        bobbers.push(node);
        if (isBoss) {
          setRing(0xff6a40, 0xff4020, 1);
        } else {
          setRing(0xffd060, 0xffb800, 0.9);
        }
        rings.push(ring);
        setMarker('nodeCurrent', true, true);
        if (glow) {
          glow.material.emissive.setHex(0xffd060);
          glow.material.emissiveIntensity = 1;
          glow.material.color.setHex(0xffd060);
          disposables.push(glow);
          glows.push(glow);
        }
      } else {
        color = isBoss ? 0x703030 : 0x55555c;
        setRing(isBoss ? 0x7a3030 : 0x55555c, isBoss ? 0x5a1a1a : 0x000000, isBoss ? 0.35 : 0);
        setMarker('nodeLock', true, false);
        if (glow) {
          glow.material.emissive.setHex(0x000000);
          glow.material.emissiveIntensity = 0;
          glow.material.color.setHex(0x333333);
          disposables.push(glow);
        }
      }
      node.material.color.setHex(color);
    }

    if (campaign.endlessUnlocked) {
      const [ex, ez] = model ? MODEL_ENDLESS : ENDLESS_POS;
      const eg = model ? ground(ex, ez) : 0;
      const endless = makeEndlessNode(ex, ez, eg);
      endless.material.color.setHex(0xb070ff);
      group.add(endless);
      nodes.push(endless);
      disposables.push(endless);
      const sprite = makeLabel('무한 회랑 ▶ 입장');
      sprite.userData.endless = true; // 지명판을 눌러도 들어간다
      if (model) sprite.scale.multiplyScalar(1.4);
      sprite.position.set(ex, eg + 1.8, ez - (model ? 2 : 3.6));
      group.add(sprite);
      disposables.push(sprite);
      bobbers.push(endless); // 누를 수 있다는 표시로 항상 떠다닌다
      if (model) endless.scale.setScalar(1.6);
    }

    // 외전 표시: 떠 있는 느낌표
    for (const quest of openQuests(campaign)) {
      const [qx, qz] = model ? at(quest.spot) : at(quest.spot).map((v) => v * 0.5);
      const qg = model ? ground(qx, qz) : 0;
      const mark = makeEndlessNode(qx, qz, qg);
      mark.userData = { quest: quest.id, baseY: qg + 1.2 };
      mark.position.y = qg + 1.2;
      mark.material.color.setHex(0xff8a30);
      mark.material.emissive.setHex(0xa04000);
      const sprite = makeLabel('! ' + quest.title);
      sprite.userData.quest = quest.id;
      sprite.scale.multiplyScalar(1.4);
      sprite.position.set(qx, qg + 3, qz);
      group.add(mark, sprite);
      nodes.push(mark);
      disposables.push(mark, sprite);
      bobbers.push(mark);
    }

    const party = buildParty(campaign);
    if (party) {
      worldParty = party;
      group.add(party);
    }

    scene.add(group);
  }

  function show(campaign, camera) {
    shown = true;
    prevFog = scene.fog;
    scene.fog = new THREE.Fog(SKY_HORIZON, 140, 340); // 지평선 색과 일치
    build(campaign);
    if (camera) {
      camera.position.set(0, 13, 11);
      camera.lookAt(0, 0, 0);
    }
  }

  function hide() {
    shown = false;
    if (group) scene.remove(group);
    scene.fog = prevFog;
  }

  function pick(raycaster) {
    if (!group) return null;
    const hits = raycaster.intersectObjects(group.children, true);
    for (const hit of hits) {
      const ud = hit.object.userData;
      if (ud && (ud.zoneIndex !== undefined || ud.endless || ud.quest)) return ud;
    }
    return null;
  }

  function walkTo(zoneIndex, nodeIndex, onDone) {
    if (!worldParty) return;
    const target = nodes.find(
      n => n.userData.zoneIndex === zoneIndex && n.userData.nodeIndex === nodeIndex,
    );
    if (!target) return;
    if (getIsland()) {
      const from = worldParty.userData.head;
      const to = NODE_DIST[zoneIndex * 3 + nodeIndex] - MODEL_STOP_SHORT;
      const dur = Math.min(MODEL_WALK_MAX, Math.abs(to - from) / WALK_SPEED);
      walk = { road: { from, to, dur }, elapsed: 0, onDone };
      return;
    }
    walk = {
      from: worldParty.position.clone(),
      to: target.position.clone().add(new THREE.Vector3(0, 0, PARTY_FRONT_Z)),
      elapsed: 0,
      onDone,
    };
  }

  function update(dt) {
    time += dt;
    if (coastRoot?.userData.update) coastRoot.userData.update(dt);
    if (shown) getIsland()?.update(dt);
    if (walk?.road && worldParty) {
      const { from, to, dur } = walk.road;
      walk.elapsed += dt;
      const frac = dur > 0 ? Math.min(1, walk.elapsed / dur) : 1;
      placeOnRoad(worldParty, from + (to - from) * frac, to < from);
      if (frac >= 1) {
        const cb = walk.onDone;
        walk = null;
        if (cb) cb();
      }
    } else if (walk && worldParty) {
      const dist = walk.from.distanceTo(walk.to);
      walk.elapsed += dt;
      const frac = dist > 0 ? walk.elapsed * WALK_SPEED / dist : 1;
      if (frac >= 1) {
        worldParty.position.copy(walk.to);
        worldParty.position.y = ground(worldParty.position.x, worldParty.position.z);
        const cb = walk.onDone;
        walk = null;
        if (cb) cb();
      } else {
        worldParty.position.lerpVectors(walk.from, walk.to, frac);
        worldParty.position.y = ground(worldParty.position.x, worldParty.position.z);
      }
    }
    if (worldParty && shown) animateParty(worldParty, time, !!walk);
    for (const node of bobbers) {
      node.position.y = node.userData.baseY + Math.sin(time * 2.0) * 0.15;
    }
    for (const glow of glows) {
      glow.material.emissiveIntensity = 0.85 + 0.35 * Math.sin(time * 3);
    }
    for (const ring of rings) {
      if (!ring) continue;
      const pulse = 0.9 + 0.1 * Math.sin(time * 3);
      ring.scale.setScalar(ring.userData.baseScale * pulse);
    }
    for (const { group: g, baseY } of markers) {
      g.position.y = baseY + Math.sin(time * 2.0) * MARKER_BOB;
    }
    for (const cloud of cloudMeshes) {
      cloud.position.x += CLOUD_DRIFT * dt;
      if (cloud.position.x > CLOUD_WRAP) cloud.position.x -= CLOUD_WRAP * 2;
    }
    for (let i = 0; i < mistBoxes.length; i += 1) {
      const b = mistBoxes[i];
      b.userData.dx += Math.sin(time * 0.2 + i) * 0.002;
      if (b.userData.dx > 0.6) b.userData.dx = 0.6;
      if (b.userData.dx < -0.6) b.userData.dx = -0.6;
      b.position.x = b.userData.baseX + b.userData.dx;
    }
  }

  function dispose() {
    hide();
    coastRoot = null;
    clearAll(scene, group, disposables);
    nodes.length = 0;
    bobbers.length = 0;
    glows.length = 0;
    cloudMeshes.length = 0;
  }

  return { show, hide, pick, update, walkTo, dispose };
}

export default createWorldMap;
