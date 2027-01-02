// 잿들판(사막) 구역을 코드로 다시 만든 샘플. 좌표는 worldModelLayout과 같은 1200px 평면도 기준.
import * as THREE from 'three';
import { at } from '../worldModelLayout.js';
import { rng, canvas, toTexture, grain, blotches, strataTexture, brickTexture, woodTexture, rockTexture, canvasClothTexture } from './textures.js';

const PX = 1.04 * 48 / 1200; // 평면도 1px의 월드 길이
export const GROUND = 0.9; // 사막 지면 높이

const COAST = [[28, 600], [62, 562], [165, 548], [250, 568], [330, 590], [385, 600], [430, 660], [500, 668], [552, 668],
  [548, 760], [556, 800], [552, 860], [520, 878], [512, 922], [478, 918], [470, 885], [425, 876], [392, 888], [372, 925],
  [404, 930], [400, 944], [374, 946], [388, 990], [340, 1016], [262, 990], [205, 992], [188, 962], [162, 956], [168, 905],
  [188, 885], [150, 858], [140, 832], [100, 826], [45, 800], [42, 765], [68, 745], [60, 690], [55, 668], [22, 640]];

// [윤곽, 높이]: 평평한 윗면을 가진 바위 대지
const MESAS = [
  [[[62, 590], [100, 566], [160, 568], [182, 600], [178, 640], [140, 662], [95, 656], [64, 632]], 1.7],
  [[[88, 586], [120, 576], [152, 584], [160, 612], [136, 632], [100, 628]], 2.4],
  [[[280, 622], [320, 612], [352, 636], [362, 690], [346, 726], [300, 738], [282, 712], [292, 680]], 1.6],
  [[[300, 636], [330, 632], [345, 660], [336, 694], [306, 692]], 2.3],
  [[[244, 742], [288, 736], [320, 748], [318, 786], [290, 802], [246, 800]], 0.55],
  [[[30, 604], [58, 600], [66, 640], [52, 662], [30, 648]], 1.1],
];

// 길 (월드 길 좌표와 같은 점)
const ROADS = [
  [[333, 965], [333, 930], [330, 893], [320, 853], [318, 815], [280, 818]],
  [[226, 690], [225, 716], [222, 752], [222, 790], [230, 815], [280, 818], [320, 812], [348, 806], [353, 774], [385, 769], [430, 766], [466, 766], [468, 727], [470, 677], [466, 645]],
  [[466, 766], [483, 793], [500, 843], [527, 866], [556, 866]],
];

const inside = (x, y) => COAST.reduce((hit, a, i) => {
  const b = COAST[(i + 1) % COAST.length];
  return (a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) ? !hit : hit;
}, false);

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
  const brick = brickTexture(5, '#c89c64');
  const wood = woodTexture(6);
  const stone = rockTexture(8, '#b7a28a');
  const cloth = canvasClothTexture(9, '#d9c7a0');
  const redCloth = canvasClothTexture(10, '#a4543c');
  const M = {
    cliff: std({ map: strata, bumpMap: strata, bumpScale: 1.5 }),
    deep: std({ map: darkStrata, bumpMap: darkStrata, bumpScale: 2, flatShading: true }),
    rock: std({ map: stone, bumpMap: stone, bumpScale: 2, color: 0xe6c79a, flatShading: true }),
    gray: std({ map: stone, bumpMap: stone, bumpScale: 2, flatShading: true }),
    brick: std({ map: brick, bumpMap: brick, bumpScale: 2 }),
    wood: std({ map: wood }),
    dead: std({ map: wood, color: 0xa8907a, flatShading: true }),
    bush: std({ color: 0x66753a, flatShading: true }),
    dark: std({ color: 0x2c1f16 }),
    cloth: std({ color: 0x9c3b2c, side: THREE.DoubleSide }),
    canvas: std({ map: cloth, bumpMap: cloth, side: THREE.DoubleSide, flatShading: true }),
    canvasRed: std({ map: redCloth, bumpMap: redCloth, side: THREE.DoubleSide, flatShading: true }),
    screen: std({ map: cloth, color: 0xcdb48c, side: THREE.DoubleSide }),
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
  // 얕은 바다와 물거품 띠
  const cx0 = coast.reduce((s, p) => s + p[0], 0) / coast.length, cy0 = coast.reduce((s, p) => s + p[1], 0) / coast.length;
  for (const [grow, color, opacity, y] of [[1.075, 0x4f9fb0, 0.45, 0.12], [1.025, 0xcdeee8, 0.6, 0.14]]) {
    const ring = coast.map(([px, py]) => [cx0 + (px - cx0) * grow, cy0 + (py - cy0) * grow]);
    const shape = new THREE.Shape(ring.map((p) => { const [x, z] = at(p); return new THREE.Vector2(x, -z); }));
    const water = add(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }), false);
    water.receiveShadow = false;
    water.rotation.x = -Math.PI / 2;
    water.position.y = y;
  }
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
  // 두 점을 잇는 낮은 돌담 (폐허)
  const wall = (a, b, h, t = 0.42) => {
    const p = v(a), q = v(b);
    const len = p.distanceTo(q), rot = Math.atan2(-(q.z - p.z), q.x - p.x);
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    box(len, h, t, M.brick, mid, GROUND, rot);
    box(len, 0.1, t + 0.14, M.brick, mid, GROUND + h, rot);
  };

  // 야영지: 천 장막을 두른 터, 텐트, 모닥불
  const stick = (from, to, rad, mat = M.wood) => {
    const d = to.clone().sub(from);
    const m = add(new THREE.CylinderGeometry(rad, rad, d.length(), 5), mat);
    m.position.copy(from).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const screen = (a, b) => {
    const p = v(a, GROUND), q = v(b, GROUND);
    const n = Math.max(1, Math.round(p.distanceTo(q) / 0.8));
    for (let i = 0; i <= n; i++) {
      const s = p.clone().lerp(q, i / n);
      stick(s, s.clone().setY(GROUND + 0.68), 0.04);
    }
    for (let i = 0; i < n; i++) {
      const geo = new THREE.PlaneGeometry(1, 1, 6, 2);
      const pos = geo.attributes.position;
      const s = p.clone().lerp(q, i / n), e = p.clone().lerp(q, (i + 1) / n);
      const side = new THREE.Vector3(-(e.z - s.z), 0, e.x - s.x).normalize();
      for (let j = 0; j < pos.count; j++) {
        const f = pos.getX(j) + 0.5, g = pos.getY(j) + 0.5; // 가로·세로 0..1
        const sag = Math.sin(f * Math.PI);
        const pt = s.clone().lerp(e, f).addScaledVector(side, sag * (1 - g) * 0.09);
        pos.setXYZ(j, pt.x, GROUND + 0.1 + g * 0.5 - sag * g * 0.06, pt.z);
      }
      geo.computeVertexNormals();
      add(geo, M.screen);
    }
  };
  screen([180, 640], [277, 640]);
  screen([180, 640], [180, 712]); screen([277, 640], [277, 712]);
  screen([180, 712], [212, 712]); screen([242, 712], [277, 712]);
  for (const p of [[212, 712], [242, 712]]) { // 입구 깃대
    stick(v(p, GROUND), v(p, GROUND + 1.7), 0.055);
    const flag = add(new THREE.PlaneGeometry(0.5, 0.32), M.cloth);
    flag.position.copy(v(p, GROUND + 1.5)); flag.position.x += 0.27;
  }

  // 삼각 지붕 텐트: 입구는 +z(회전 전), w 폭, h 높이, d 길이
  const tent = (p, w, h, d, rot, mat) => {
    const g = new THREE.Group();
    g.position.copy(v(p, GROUND));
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
  for (const [p, s] of [[[190, 676], 0.22], [[195, 680], 0.16], [[266, 676], 0.2]]) box(s, s, s, M.wood, p, GROUND, r());

  // 나무 망루: 벌어진 네 다리, 가새, 난간 발판, 뾰족 지붕, 사다리
  const watchtower = (p, base) => {
    const o = v(p, base);
    const pt = (x, y, z) => new THREE.Vector3(o.x + x, o.y + y, o.z + z);
    const DECK = 1.55, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const leg = (i, y) => { const [x, z] = corners[i % 4]; const w = 0.48 - (y / DECK) * 0.13; return pt(x * w, y, z * w); };
    for (let i = 0; i < 4; i++) {
      stick(leg(i, 0), leg(i, DECK), 0.06);
      for (const [lo, hi] of [[0.12, 0.78], [0.78, 1.45]]) {
        stick(leg(i, lo), leg(i + 1, hi), 0.025);
        stick(leg(i + 1, lo), leg(i, hi), 0.025);
        stick(leg(i, hi), leg(i + 1, hi), 0.03);
      }
    }
    const plank = (w, h, d, y, mat) => { const m = add(worldUV(new THREE.BoxGeometry(w, h, d), 1), mat); m.position.copy(pt(0, y, 0)); return m; };
    plank(0.98, 0.09, 0.98, DECK, M.wood);
    for (let i = 0; i < 4; i++) {
      const [x, z] = corners[i], [nx, nz] = corners[(i + 1) % 4];
      stick(pt(x * 0.45, DECK, z * 0.45), pt(x * 0.45, DECK + 0.72, z * 0.45), 0.035);
      stick(pt(x * 0.45, DECK + 0.3, z * 0.45), pt(nx * 0.45, DECK + 0.3, nz * 0.45), 0.028);
    }
    const roof = add(worldUV(new THREE.ConeGeometry(0.82, 0.55, 4), 1.2), M.dead);
    roof.position.copy(pt(0, DECK + 0.98, 0));
    roof.rotation.y = Math.PI / 4;
    for (const x of [-0.14, 0.14]) stick(pt(x, 0, 0.7), pt(x, DECK, 0.46), 0.025);
    for (let y = 0.2; y < DECK; y += 0.22) {
      const z = 0.7 - (y / DECK) * 0.24;
      stick(pt(-0.14, y, z), pt(0.14, y, z), 0.018);
    }
  };
  watchtower([176, 770], GROUND);
  watchtower([278, 776], GROUND + 0.55);
  for (const [p, s2] of [[[180, 802], 0.34], [[190, 808], 0.24]]) box(s2, s2, s2, M.wood, p, GROUND, r());

  // 모닥불
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const stoneMesh = add(new THREE.DodecahedronGeometry(0.11, 0), M.gray);
    stoneMesh.position.copy(v([228, 680], GROUND + 0.05)).add(new THREE.Vector3(Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36));
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    stick(v([228, 680], GROUND + 0.05).add(new THREE.Vector3(Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28)), v([228, 680], GROUND + 0.28), 0.05, M.dead);
  }
  const flames = [[0.17, 0.6, 0xff7a1a], [0.11, 0.45, 0xffc23a], [0.05, 0.3, 0xfff0a0]].map(([rad, h, color]) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 6), new THREE.MeshBasicMaterial({ color }));
    f.position.copy(v([228, 680], GROUND + 0.1 + h / 2));
    group.add(f);
    return f;
  });
  const fire = new THREE.PointLight(0xff8a2a, 5, 6, 1.6);
  fire.position.copy(v([228, 680], GROUND + 0.9));
  group.add(fire);

  // 무너진 폐허
  wall([388, 790], [388, 826], 0.75, 0.32); wall([394, 832], [424, 836], 0.5, 0.32);
  wall([434, 836], [452, 828], 0.65, 0.32); wall([458, 822], [448, 790], 0.9, 0.32);
  box(1.1, 0.55, 1.1, M.brick, [417, 808], GROUND, 0.25);
  for (const [p, h] of [[[402, 786], 1.2], [[432, 785], 0.55], [[445, 815], 0.3]]) {
    const col = add(worldUV(new THREE.CylinderGeometry(0.17, 0.2, h, 8), 1.5), M.brick);
    col.position.copy(v(p, GROUND + h / 2));
    box(0.46, 0.1, 0.46, M.brick, p, GROUND + h);
  }

  // 사암 집: 난간 지붕, 문, 천막
  const house = (p, s, h, rot) => {
    box(s, h, s, M.brick, p, GROUND, rot);
    box(s + 0.14, 0.14, s + 0.14, M.brick, p, GROUND + h, rot);
    box(s - 0.3, 0.06, s - 0.3, M.wood, p, GROUND + h + 0.12, rot);
    const front = new THREE.Vector3(Math.sin(rot), 0, Math.cos(rot)).multiplyScalar(s / 2 + 0.02);
    const door = box(0.3, 0.5, 0.06, M.dark, p, GROUND, rot);
    door.position.add(front);
    const awning = add(new THREE.PlaneGeometry(0.7, 0.45), M.cloth);
    awning.position.copy(door.position).add(front.clone().multiplyScalar(0.18));
    awning.position.y = GROUND + 0.68;
    awning.rotation.set(-Math.PI / 2 + 0.4, rot, 0, 'YXZ');
  };
  house([395, 724], 1.05, 0.85, 0.05); house([428, 731], 1.15, 1, -0.12); house([498, 755], 1, 0.8, -0.35);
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
  for (let px = 524; px <= 580; px += 5) box(0.18, 0.1, 1, M.wood, [px, 867], GROUND - 0.02 + r() * 0.03);
  for (const dy of [-12, 12]) {
    box(2.4, 0.07, 0.07, M.wood, [552, 867 + dy], GROUND + 0.42);
    for (let px = 524; px <= 580; px += 18) box(0.12, 0.55, 0.12, M.wood, [px, 867 + dy], GROUND);
  }

  group.userData.update = (t) => {
    flames.forEach((f, i) => f.scale.set(1, 1 + Math.sin(t * 9 + i * 2) * 0.18, 1));
    fire.intensity = 5 + Math.sin(t * 13);
  };
  return group;
}
