// 잿들판(사막) 구역을 코드로 다시 만든 샘플. 좌표는 worldModelLayout과 같은 1200px 평면도 기준.
import * as THREE from 'three';
import { at } from '../worldModelLayout.js';
import { rng, canvas, toTexture, grain, blotches, strataTexture, woodTexture, rockTexture, canvasClothTexture } from './textures.js';
import { BASE, CAMP_Y, DESERT_COAST as COAST, DESERT_Y as GROUND, PX, inside as insidePoly } from './terrain.js';

export { GROUND };

// [윤곽, 높이]: 평평한 윗면을 가진 바위 대지
const MESAS = [
  [[[62, 590], [100, 566], [160, 568], [182, 600], [178, 640], [140, 662], [95, 656], [64, 632]], 2.4],
  [[[88, 586], [120, 576], [152, 584], [160, 612], [136, 632], [100, 628]], 3.5],
  [[[280, 622], [320, 612], [352, 636], [362, 690], [346, 726], [300, 738], [282, 712], [292, 680]], 2.3],
  [[[300, 636], [330, 632], [345, 660], [336, 694], [306, 692]], 3.3],
  [[[244, 742], [288, 736], [320, 748], [318, 786], [290, 802], [246, 800]], 0.9],
  [[[30, 604], [58, 600], [66, 640], [52, 662], [30, 648]], 1.7],
];

// 길 (월드 길 좌표와 같은 점)
const ROADS = [
  [[333, 965], [333, 930], [330, 893], [320, 853], [318, 815], [280, 818]],
  [[226, 690], [225, 716], [222, 752], [222, 790], [230, 815], [280, 818], [320, 812], [348, 806], [353, 774], [385, 769], [430, 766], [466, 766], [468, 727], [470, 677], [466, 645]],
  [[466, 766], [483, 793], [500, 843], [527, 866], [556, 866]],
];

const inside = (x, y) => insidePoly(COAST, x, y);

const v = (p, y = 0) => { const [x, z] = at(p); return new THREE.Vector3(x, y, z); };

// 윤곽선을 잘게 나눠 울퉁불퉁하게
function jag(poly, r, amp, step = 22) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(len / step));
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    for (let k = 0; k < n; k++) {
      const t = k / n, j = k ? (r() - 0.5) * amp : 0;
      out.push([a[0] + (b[0] - a[0]) * t + nx * j, a[1] + (b[1] - a[1]) * t + ny * j]);
    }
  }
  return out;
}

// 면 방향에 따라 월드 좌표로 UV를 다시 매긴다 → 어떤 크기에서도 텍스처 밀도가 같다
function worldUV(geo, tile, topRect) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, w;
    if (ay >= ax && ay >= az) {
      if (topRect) { u = (x - topRect.x) / topRect.w; w = 1 - (z - topRect.z) / topRect.h; } else { u = x / tile; w = z / tile; }
    } else if (ax > az) { u = z / tile; w = y / tile; } else { u = x / tile; w = y / tile; }
    uv[i * 2] = u; uv[i * 2 + 1] = w;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

function slab(poly, y0, y1, bevel = 0.08) {
  const shape = new THREE.Shape(poly.map((p) => { const [x, z] = at(p); return new THREE.Vector2(x, -z); }));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0 - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y0 + bevel, 0);
  return geo;
}

// 모래·길·그늘을 한 장에 굽는다 (모델 텍스처보다 약 4배 촘촘하게)
function bakeGround(rect) {
  const W = 2048, H = Math.round((W * rect.h) / rect.w);
  const k = W / rect.w;
  const toC = (p) => { const [x, z] = at(p); return [(x - rect.x) * k, (z - rect.z) * k]; };
  const r = rng(7);
  const [c, x] = canvas(W, H);
  x.fillStyle = '#d3ab6e'; x.fillRect(0, 0, W, H);
  blotches(x, W, H, r, 260, '244,214,150', [40, 220], 0.35);
  blotches(x, W, H, r, 200, '150,100,55', [30, 160], 0.22);
  // 바람결
  for (let i = 0; i < 520; i++) {
    const px = r() * W, py = r() * H, len = 40 + r() * 120;
    for (const [dy, style] of [[0, 'rgba(255,232,180,.38)'], [4, 'rgba(130,85,45,.22)']]) {
      x.strokeStyle = style; x.lineWidth = 3;
      x.beginPath(); x.moveTo(px, py + dy);
      x.quadraticCurveTo(px + len / 2, py + dy - 10 - r() * 6, px + len, py + dy); x.stroke();
    }
  }
  grain(x, W, H, r, 90000, ['rgba(255,236,190,.45)', 'rgba(110,70,35,.35)', 'rgba(180,130,80,.5)'], [1, 4]);
  // 길: 어두운 테두리 → 다진 흙 → 바큇자국 → 자갈
  x.lineJoin = x.lineCap = 'round';
  const trace = (road) => { x.beginPath(); road.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...toC(p))); x.stroke(); };
  const wide = 15 * PX * k;
  for (const [width, style] of [[1.5, 'rgba(120,76,40,.35)'], [1.18, '#a57c4b'], [0.92, '#e4c891']]) {
    x.strokeStyle = style; x.lineWidth = wide * width; ROADS.forEach(trace);
  }
  x.strokeStyle = 'rgba(150,108,66,.35)'; x.lineWidth = wide * 0.46; ROADS.forEach(trace);
  x.strokeStyle = '#e4c891'; x.lineWidth = wide * 0.24; ROADS.forEach(trace);
  for (const road of ROADS) {
    for (let i = 1; i < road.length; i++) {
      const a = toC(road[i - 1]), b = toC(road[i]);
      const n = Math.hypot(b[0] - a[0], b[1] - a[1]) / 5;
      for (let j = 0; j < n; j++) {
        const t = r(), side = (r() - 0.5) * wide * 1.25;
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const px = a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / len) * side;
        const py = a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / len) * side;
        const s = 2 + r() * (Math.abs(side) > wide * 0.4 ? 7 : 3);
        x.fillStyle = 'rgba(80,50,28,.55)'; x.beginPath(); x.ellipse(px + 1.5, py + 2, s, s * 0.7, r() * 3, 0, 7); x.fill();
        x.fillStyle = r() < 0.5 ? '#c4a06c' : '#ecd6a6'; x.beginPath(); x.ellipse(px, py, s, s * 0.7, r() * 3, 0, 7); x.fill();
      }
    }
  }
  // 갈라진 땅
  x.strokeStyle = 'rgba(105,66,34,.4)'; x.lineWidth = 2;
  for (const center of [[140, 720], [420, 850], [300, 905], [110, 780], [250, 770], [500, 720]]) {
    const [cx, cy] = toC(center);
    for (let i = 0; i < 40; i++) {
      let px = cx + (r() - 0.5) * 200, py = cy + (r() - 0.5) * 140, dir = r() * 7;
      x.beginPath(); x.moveTo(px, py);
      for (let s = 0; s < 4; s++) { dir += (r() - 0.5) * 1.6; px += Math.cos(dir) * 14; py += Math.sin(dir) * 14; x.lineTo(px, py); }
      x.stroke();
    }
  }
  // 야영지 마당: 밟혀서 다져진 흙
  const [mx, my] = toC([228, 676]);
  const yard = x.createRadialGradient(mx, my, 0, mx, my, 55 * PX * k);
  yard.addColorStop(0, 'rgba(110,74,42,.75)'); yard.addColorStop(1, 'rgba(140,100,60,0)');
  x.fillStyle = yard; x.fillRect(mx - 60 * PX * k, my - 60 * PX * k, 120 * PX * k, 120 * PX * k);
  return toTexture(c, false);
}

export function buildDesert() {
  const group = new THREE.Group();
  group.name = 'desertSample';
  const r = rng(11);
  const std = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.95, ...opts });
  const strata = strataTexture(3, '#b98550');
  const darkStrata = strataTexture(4, '#7d5c46');
  const wood = woodTexture(6);
  const stone = rockTexture(8, '#b7a28a');
  const towerStone = rockTexture(12, '#cfc6b8');
  const cloth = canvasClothTexture(9, '#d9c7a0');
  const redCloth = canvasClothTexture(10, '#a4543c');
  const M = {
    tower: std({ map: towerStone, bumpMap: towerStone, bumpScale: 2.5, color: 0xb5a690, flatShading: true }),
    cliff: std({ map: strata, bumpMap: strata, bumpScale: 1.5 }),
    deep: std({ map: darkStrata, bumpMap: darkStrata, bumpScale: 2, flatShading: true }),
    rock: std({ map: stone, bumpMap: stone, bumpScale: 2, color: 0xe6c79a, flatShading: true }),
    gray: std({ map: stone, bumpMap: stone, bumpScale: 2, flatShading: true }),
    wood: std({ map: wood }),
    dead: std({ map: wood, color: 0xa8907a, flatShading: true }),
    bush: std({ color: 0x66753a, flatShading: true }),
    dark: std({ color: 0x2c1f16 }),
    cloth: std({ color: 0x9c3b2c, side: THREE.DoubleSide }),
    canvas: std({ map: cloth, bumpMap: cloth, side: THREE.DoubleSide, flatShading: true }),
    canvasRed: std({ map: redCloth, bumpMap: redCloth, side: THREE.DoubleSide, flatShading: true }),
    plank: std({ map: wood, color: 0xd6ab7a }),
    thatch: std({ map: wood, color: 0xe6c27a, flatShading: true, side: THREE.DoubleSide }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffb347 }),
    tip: std({ map: wood, color: 0xe8c79a, flatShading: true }),
  };
  const add = (geo, mat, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast; m.receiveShadow = true;
    group.add(m);
    return m;
  };

  // 지형
  const coast = jag(COAST, r, 12);
  const xs = COAST.map((p) => at(p)[0]), zs = COAST.map((p) => at(p)[1]);
  const rect = { x: Math.min(...xs) - 1, z: Math.min(...zs) - 1 };
  rect.w = Math.max(...xs) + 1 - rect.x; rect.h = Math.max(...zs) + 1 - rect.z;
  const groundTex = bakeGround(rect);
  const ground = std({ map: groundTex, bumpMap: groundTex, bumpScale: 1.2 });
  add(worldUV(slab(coast, 0.35, GROUND, 0.1), 5, rect), [ground], false);
  add(worldUV(slab(jag(coast, r, 9, 30), -0.6, 0.38, 0.12), 4), M.deep);
  // 바위 대지: 두 단으로 깎은 듯한 절벽
  for (const [poly, h] of MESAS) {
    const edge = jag(poly, r, 7, 16);
    const cx = edge.reduce((s, p) => s + p[0], 0) / edge.length, cy = edge.reduce((s, p) => s + p[1], 0) / edge.length;
    const shrink = (f) => edge.map(([px, py]) => [cx + (px - cx) * f, cy + (py - cy) * f]);
    add(worldUV(slab(edge, GROUND - 0.1, GROUND + h * 0.55, 0.1), 3.5), M.cliff);
    add(worldUV(slab(shrink(0.88), GROUND + h * 0.55 - 0.1, GROUND + h, 0.12), 3.5), M.cliff);
  }

  const box = (w, h, d, mat, p, y, rot = 0) => {
    const m = add(worldUV(new THREE.BoxGeometry(w, h, d), 2.2), mat);
    m.position.copy(v(p, y + h / 2));
    m.rotation.y = rot;
    return m;
  };
  // 야영지 대지와 오르는 계단
  const mound = [[170, 632], [228, 624], [288, 632], [290, 680], [286, 718], [228, 722], [172, 718], [166, 676]];
  add(worldUV(slab(jag(mound, r, 5, 18), GROUND - 0.1, CAMP_Y, 0.09), 3.5), M.cliff);
  for (let i = 0; i < 7; i++) {
    const h = ((CAMP_Y - GROUND) * (7 - i)) / 7;
    const m = add(worldUV(new THREE.BoxGeometry(1.25, h, (30 * PX) / 7 + 0.02), 1.5), M.rock);
    m.position.copy(v([227, 720 + (i + 0.5) * (30 / 7)], GROUND + h / 2));
  }

  // 야영지: 목책을 두른 터, 텐트, 모닥불
  const stick = (from, to, rad, mat = M.wood) => {
    const d = to.clone().sub(from);
    const m = add(new THREE.CylinderGeometry(rad, rad, d.length(), 5), mat);
    m.position.copy(from).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  // 나무 목책: 끝을 뾰족하게 깎은 통나무를 촘촘히 박고 가로대를 댄다
  const palisade = (a, b) => {
    const p = v(a, CAMP_Y), q = v(b, CAMP_Y);
    const len = p.distanceTo(q), n = Math.max(1, Math.round(len / 0.17));
    for (let i = 0; i <= n; i++) {
      const s = p.clone().lerp(q, i / n), h = 0.66 + r() * 0.16;
      stick(s, s.clone().setY(CAMP_Y + h), 0.085);
      const tip = add(new THREE.ConeGeometry(0.085, 0.2, 5), M.tip);
      tip.position.copy(s).setY(CAMP_Y + h + 0.1);
    }
    for (const y of [0.22, 0.52]) stick(p.clone().setY(CAMP_Y + y), q.clone().setY(CAMP_Y + y), 0.035, M.dead);
  };
  palisade([180, 640], [277, 640]);
  palisade([180, 640], [180, 712]); palisade([277, 640], [277, 712]);
  palisade([180, 712], [212, 712]); palisade([242, 712], [277, 712]);
  for (const p of [[212, 712], [242, 712], [180, 640], [277, 640], [180, 712], [277, 712]]) {
    const gate = p[0] === 212 || p[0] === 242;
    stick(v(p, CAMP_Y), v(p, CAMP_Y + (gate ? 1.35 : 1.05)), 0.12);
    const cap = add(new THREE.ConeGeometry(0.15, 0.28, 5), M.tip);
    cap.position.copy(v(p, CAMP_Y + (gate ? 1.49 : 1.19)));
  }
  stick(v([212, 712], CAMP_Y + 1.18), v([242, 712], CAMP_Y + 1.18), 0.06);
  const banner = add(new THREE.PlaneGeometry(0.34, 0.42), M.cloth);
  banner.position.copy(v([227, 712], CAMP_Y + 0.94));

  // 삼각 지붕 텐트: 입구는 +z(회전 전), w 폭, h 높이, d 길이
  const tent = (p, w, h, d, rot, mat, base = CAMP_Y) => {
    const g = new THREE.Group();
    g.position.copy(v(p, base));
    g.rotation.y = rot;
    g.scale.setScalar(1.12);
    group.add(g);
    const tri = (pts, m) => {
      const geo = new THREE.BufferGeometry().setFromPoints(pts.map((q) => new THREE.Vector3(...q)));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(worldUV(geo, 1.6), m);
      mesh.castShadow = mesh.receiveShadow = true;
      g.add(mesh);
    };
    const L = -w / 2, R = w / 2, F = d / 2, B = -d / 2;
    tri([[L, 0, F], [0, h, F], [0, h, B], [L, 0, F], [0, h, B], [L, 0, B]], mat);
    tri([[R, 0, B], [0, h, B], [0, h, F], [R, 0, B], [0, h, F], [R, 0, F]], mat);
    tri([[L, 0, B], [0, h, B], [R, 0, B]], mat);
    tri([[L, 0, F - 0.02], [R, 0, F - 0.02], [0, h, F - 0.02]], M.dark); // 어두운 안쪽
    tri([[L, 0, F], [-w * 0.1, 0, F + 0.06], [0, h, F]], mat); // 젖힌 자락
    tri([[w * 0.1, 0, F + 0.06], [R, 0, F], [0, h, F]], mat);
    const local = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(g.position);
    stick(local(0, h, B - 0.12), local(0, h, F + 0.12), 0.035);
    for (const z of [B, F]) {
      stick(local(0, 0, z), local(0, h + 0.14, z), 0.035);
      stick(local(0, h, z), local(0, 0.02, z + Math.sign(z) * 0.5), 0.008, M.dark); // 당김줄
    }
  };
  tent([201, 659], 0.95, 0.8, 1.15, 0.75, M.canvas);
  tent([256, 659], 0.95, 0.8, 1.15, -0.75, M.canvasRed);
  tent([199, 693], 0.85, 0.7, 1, Math.PI / 2, M.canvasRed);
  tent([258, 693], 0.85, 0.7, 1, -Math.PI / 2, M.canvas);
  tent([229, 652], 1.05, 0.95, 1, 0, M.canvas);
  for (const [p, s] of [[[190, 676], 0.22], [[195, 680], 0.16], [[266, 676], 0.2]]) box(s, s, s, M.wood, p, CAMP_Y, r());

  // 돌탑: 위로 갈수록 좁아지는 돌 몸통, 창과 문, 총안
  const stoneTower = (p, base) => {
    const o = v(p, base);
    const block = (w, h, d, x, y, z, mat = M.tower) => {
      const m = add(worldUV(new THREE.BoxGeometry(w, h, d), 1.3), mat);
      m.position.set(o.x + x, o.y + y + h / 2, o.z + z);
    };
    block(1.2, 0.22, 1.2, 0, -0.05, 0);
    block(1, 0.65, 1, 0, 0.17, 0);
    block(0.9, 0.7, 0.9, 0, 0.82, 0);
    block(1.14, 0.2, 1.14, 0, 1.52, 0);
    for (const x of [-0.45, 0, 0.45]) {
      for (const z of [-0.45, 0, 0.45]) if (x || z) block(0.25, 0.3, 0.25, x, 1.72, z);
    }
    block(0.26, 0.42, 0.04, 0, 0.17, 0.5, M.dark);
    block(0.16, 0.3, 0.04, 0, 1.02, 0.45, M.dark);
    block(0.04, 0.3, 0.16, 0.45, 1.02, 0, M.dark);
  };
  stoneTower([176, 770], GROUND);
  stoneTower([278, 776], GROUND + 0.9);
  for (const [p, s2] of [[[180, 802], 0.34], [[190, 808], 0.24]]) box(s2, s2, s2, M.wood, p, GROUND, r());

  // 모닥불
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const stoneMesh = add(new THREE.DodecahedronGeometry(0.11, 0), M.gray);
    stoneMesh.position.copy(v([228, 680], CAMP_Y + 0.05)).add(new THREE.Vector3(Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36));
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    stick(v([228, 680], CAMP_Y + 0.05).add(new THREE.Vector3(Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28)), v([228, 680], CAMP_Y + 0.28), 0.05, M.dead);
  }
  const flames = [[0.17, 0.6, 0xff7a1a], [0.11, 0.45, 0xffc23a], [0.05, 0.3, 0xfff0a0]].map(([rad, h, color]) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 6), new THREE.MeshBasicMaterial({ color }));
    f.position.copy(v([228, 680], CAMP_Y + 0.1 + h / 2));
    group.add(f);
    return f;
  });
  const fire = new THREE.PointLight(0xff8a2a, 5, 6, 1.6);
  fire.position.copy(v([228, 680], CAMP_Y + 0.9));
  group.add(fire);

  // 목조 마을: 통나무 기둥, 판자벽, 볏짚 맞배지붕
  const local = (p, rot, base) => {
    const o = v(p, base), up = new THREE.Vector3(0, 1, 0);
    return (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(up, rot).add(o);
  };
  const gable = (p, rot, w, d, y, rise, mat) => {
    const pt = local(p, rot, GROUND);
    const L = -w / 2 - 0.12, R = w / 2 + 0.12, F = d / 2 + 0.14, B = -d / 2 - 0.14;
    for (const pts of [
      [[L, y, F], [0, y + rise, F], [0, y + rise, B], [L, y, F], [0, y + rise, B], [L, y, B]],
      [[R, y, B], [0, y + rise, B], [0, y + rise, F], [R, y, B], [0, y + rise, F], [R, y, F]],
      [[L, y, d / 2], [w / 2 + 0.12, y, d / 2], [0, y + rise, d / 2]],
      [[w / 2 + 0.12, y, -d / 2], [L, y, -d / 2], [0, y + rise, -d / 2]],
    ]) {
      const geo = new THREE.BufferGeometry().setFromPoints(pts.map((q) => pt(...q)));
      geo.computeVertexNormals();
      add(worldUV(geo, 1.1), mat);
    }
    stick(pt(0, y + rise + 0.02, B - 0.06), pt(0, y + rise + 0.02, F + 0.06), 0.05, M.dead);
  };
  const cabin = (p, w, d, h, rot) => {
    const pt = local(p, rot, GROUND);
    box(w, h, d, M.plank, p, GROUND, rot);
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) stick(pt(x, 0, z), pt(x, h + 0.08, z), 0.07, M.dead);
    for (const y of [0.04, h]) {
      for (const z of [-d / 2, d / 2]) stick(pt(-w / 2, y, z), pt(w / 2, y, z), 0.045, M.dead);
      for (const x of [-w / 2, w / 2]) stick(pt(x, y, -d / 2), pt(x, y, d / 2), 0.045, M.dead);
    }
    const panel = (x, y, pw, ph, mat) => {
      const m = add(new THREE.BoxGeometry(pw, ph, 0.04), mat);
      m.position.copy(pt(x, y + ph / 2, d / 2 + 0.02));
      m.rotation.y = rot;
    };
    panel(-w * 0.18, 0, 0.28, 0.48, M.dark);
    panel(w * 0.24, 0.24, 0.2, 0.18, M.glow);
    gable(p, rot, w, d, h + 0.04, 0.48, M.thatch);
  };
  cabin([394, 724], 1, 0.9, 0.62, 0.05);
  cabin([431, 730], 1.15, 0.95, 0.68, -0.12);
  cabin([498, 754], 0.95, 0.85, 0.6, -0.35);

  // 둥근 목책 우리와 그 안의 헛간
  const ring = (i) => {
    const a = (i / 12) * Math.PI * 2;
    return [422 + Math.cos(a) * 38, 813 + Math.sin(a) * 27];
  };
  for (let i = 0; i < 12; i++) if (i !== 7 && i !== 2) palisade(ring(i), ring(i + 1));
  const shed = (p, w, d, rot) => {
    const pt = local(p, rot, GROUND);
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) stick(pt(x, 0, z), pt(x, 0.8, z), 0.06, M.dead);
    box(w, 0.1, d, M.plank, p, GROUND + 0.04, rot);
    gable(p, rot, w, d, 0.8, 0.34, M.plank);
  };
  shed([420, 808], 0.95, 0.8, 0.2);
  shed([318, 846], 0.8, 0.65, -0.25);

  // 나무통, 상자, 짐수레
  for (const p of [[406, 742], [414, 744], [446, 742], [482, 766], [444, 818], [400, 822], [236, 884]]) {
    const barrel = add(worldUV(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 9), 0.6), M.plank);
    barrel.position.copy(v(p, GROUND + 0.15));
  }
  for (const [p, size] of [[[380, 736], 0.24], [[447, 748], 0.2], [[398, 804], 0.26]]) box(size, size, size, M.plank, p, GROUND, r());
  const cart = local([462, 742], 0.5, GROUND);
  box(0.75, 0.16, 0.45, M.plank, [462, 742], GROUND + 0.18, 0.5);
  for (const z of [-0.27, 0.27]) {
    const wheel = add(new THREE.TorusGeometry(0.17, 0.035, 5, 10), M.dead);
    wheel.position.copy(cart(-0.15, 0.17, z));
    wheel.rotation.y = 0.5;
  }
  stick(cart(0.35, 0.24, 0), cart(0.85, 0.06, 0), 0.03, M.dead);

  // 길가 울타리
  for (const [a, b] of [[[372, 750], [410, 748]], [[482, 722], [486, 690]], [[444, 780], [458, 800]], [[246, 838], [296, 836]]]) {
    const p = v(a, GROUND), q = v(b, GROUND), n = Math.max(2, Math.round(p.distanceTo(q) / 0.45));
    for (let i = 0; i <= n; i++) {
      const at0 = p.clone().lerp(q, i / n);
      stick(at0, at0.clone().setY(GROUND + 0.34), 0.035, M.dead);
    }
    for (const y of [0.16, 0.3]) stick(p.clone().setY(GROUND + y), q.clone().setY(GROUND + y), 0.022, M.wood);
  }

  // 남쪽 나루
  for (let px = 392; px <= 450; px += 4.5) box(0.17, 0.08, 0.7, M.plank, [px, 936], GROUND - 0.5);
  for (let px = 398; px <= 450; px += 13) for (const dy of [-9, 9]) stick(v([px, 936 + dy], -0.2), v([px, 936 + dy], GROUND - 0.2), 0.06, M.dead);
  tent([250, 884], 0.75, 0.6, 0.85, 0.4, M.canvas, GROUND);

  // 바위 덩어리
  const rock = (p, s, mat, y = GROUND) => {
    const geo = new THREE.DodecahedronGeometry(s, s > 0.6 ? 1 : 0);
    const pos = geo.attributes.position;
    const noise = new Map();
    for (let i = 0; i < pos.count; i++) {
      const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((n) => n.toFixed(3)).join();
      if (!noise.has(key)) noise.set(key, 0.72 + r() * 0.5);
      const f = noise.get(key);
      pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f * 0.68, pos.getZ(i) * f);
    }
    const m = add(worldUV(geo, 2.5), mat);
    m.position.copy(v(p, y + s * 0.3));
    m.rotation.y = r() * 6;
  };
  const cluster = (p, s, n, spread, mat) => {
    rock(p, s, mat);
    for (let i = 1; i < n; i++) rock([p[0] + (r() - 0.5) * spread, p[1] + (r() - 0.5) * spread], s * (0.35 + r() * 0.4), mat);
  };
  cluster([72, 792], 1, 7, 50, M.gray); cluster([240, 955], 1.15, 14, 85, M.gray); cluster([205, 928], 0.75, 7, 45, M.gray);
  cluster([290, 862], 0.7, 4, 30, M.gray); cluster([503, 908], 0.7, 3, 24, M.gray); cluster([366, 668], 0.8, 3, 20, M.gray);
  cluster([45, 622], 0.8, 5, 40, M.rock); cluster([150, 890], 0.7, 5, 40, M.rock);
  for (let i = 0; i < 260; i++) { // 잔돌: 해안과 절벽 밑에 몰아서
    const base = r() < 0.6 ? coast[(r() * coast.length) | 0] : MESAS[(r() * MESAS.length) | 0][0][(r() * 5) | 0];
    const dir = r() < 0.5 ? 1 : -1;
    rock([base[0] + (r() * 14) * dir, base[1] + (r() - 0.5) * 16], 0.07 + r() * 0.16, r() < 0.5 ? M.rock : M.gray, GROUND - 0.05);
  }

  // 말라 죽은 나무
  const branch = (from, dir, len, rad, depth) => {
    const to = from.clone().addScaledVector(dir, len);
    const m = add(new THREE.CylinderGeometry(rad * 0.55, rad, len, 5), M.dead);
    m.position.copy(from).lerp(to, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    if (depth <= 0) return;
    for (let i = 0; i < 3; i++) {
      const d = dir.clone().add(new THREE.Vector3(r() - 0.5, r() * 0.4 - 0.05, r() - 0.5).multiplyScalar(1.6)).normalize();
      branch(to, d, len * 0.68, rad * 0.55, depth - 1);
    }
  };
  for (const p of [[108, 725], [158, 750], [180, 832], [292, 645], [350, 752], [322, 882], [132, 690], [96, 690], [200, 872], [510, 700]]) {
    branch(v(p, GROUND - 0.05), new THREE.Vector3((r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3).normalize(), 0.8 + r() * 0.3, 0.16, 2);
  }
  // 덤불과 마른 풀
  const bush = (p, s) => {
    for (let i = 0; i < 4; i++) {
      const m = add(new THREE.IcosahedronGeometry(s * (1 - i * 0.16), 0), M.bush);
      m.position.copy(v([p[0] + (r() - 0.5) * 14, p[1] + (r() - 0.5) * 14], GROUND + s * 0.4 + i * 0.07));
      m.rotation.set(r() * 3, r() * 3, 0);
    }
  };
  for (const p of [[526, 722], [532, 762], [528, 800], [522, 838], [536, 858], [500, 912], [510, 690], [520, 706]]) bush(p, 0.5);
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 0.28, 3), std({ color: 0xa99448 }), 420);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 420; i += 6) {
    let cx, cy;
    do { cx = 60 + r() * 480; cy = 600 + r() * 380; } while (!inside(cx, cy));
    for (let j = 0; j < 6; j++) {
      dummy.position.copy(v([cx + (r() - 0.5) * 9, cy + (r() - 0.5) * 9], GROUND + 0.1));
      dummy.rotation.set((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7);
      dummy.updateMatrix();
      tufts.setMatrixAt(i + j, dummy.matrix);
    }
  }
  tufts.castShadow = true;
  group.add(tufts);

  // 요새로 건너가는 나무 다리
  const deck = (px) => GROUND + (BASE.fort - GROUND) * Math.max(0, Math.min(1, (px - 506) / 47));
  for (let px = 506; px <= 562; px += 4.5) box(0.2, 0.1, 1, M.wood, [px, 864], deck(px) - 0.06);
  for (const dy of [-13, 13]) {
    for (let px = 510; px <= 550; px += 13) {
      stick(v([px, 864 + dy], -0.3), v([px, 864 + dy], deck(px) + 0.5), 0.065, M.dead);
      if (px < 545) stick(v([px, 864 + dy], deck(px) + 0.4), v([px + 13, 864 + dy], deck(px + 13) + 0.4), 0.035);
    }
  }

  group.userData.update = (t) => {
    flames.forEach((f, i) => f.scale.set(1, 1 + Math.sin(t * 9 + i * 2) * 0.18, 1));
    fire.intensity = 5 + Math.sin(t * 13);
  };
  return group;
}
