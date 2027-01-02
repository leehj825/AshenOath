// 숲·지하묘지·요새·왕좌의 지형: 색과 길을 한 장에 굽고, 평평한 대지와 각진 절벽으로 세운다.
import * as THREE from 'three';
import { at, ROAD_POINTS } from '../worldModelLayout.js';
import { REGIONS, PLATFORMS, STAIRS, POOLS, LAVA, PEAKS, BASE, PX, inside, toPx, hash } from './terrain.js';
import { rng, canvas, toTexture, grain, blotches, strataTexture, rockTexture, brickTexture } from './textures.js';

const ORDER = ['north', 'forest', 'crypt', 'throne', 'fort'];
// 지역을 덮는 평면도 범위
const AREA = { x: 130, y: 20, w: 1060, h: 1140 };

const COLORS = {
  north: ['#718a58', '#93a878', '#566d44'], forest: ['#5d7a33', '#7f9a44', '#415a26'], crypt: ['#869e96', '#a9bdb4', '#5e776f'],
  throne: ['#5f4a72', '#7d6496', '#3a2c4a'], fort: ['#704740', '#92604e', '#472c27'],
};
const ROAD = { north: '#bd9e6c', forest: '#c6a46c', crypt: '#b9c4b6', throne: '#9a82ac', fort: '#a88272' };
const CLIFF = { north: 0x7d6a50, forest: 0x86603f, crypt: 0x667572, throne: 0x52406a, fort: 0x6a433a };

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');

function bake() {
  const k = 4096 / AREA.h; // 평면도 1px당 캔버스 픽셀
  const [c, x] = canvas(Math.round(AREA.w * k), 4096);
  const r = rng(51);
  const toC = ([px, py]) => [(px - AREA.x) * k, (py - AREA.y) * k];
  const path = (poly) => { x.beginPath(); poly.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...toC(p))); x.closePath(); };
  for (const region of ORDER) {
    const [base, light, dark] = COLORS[region];
    x.save();
    path(REGIONS[region]);
    x.clip();
    x.fillStyle = base; x.fillRect(0, 0, c.width, c.height);
    const xs = REGIONS[region].map((p) => toC(p)[0]), ys = REGIONS[region].map((p) => toC(p)[1]);
    const bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
    const scatter = (n, draw) => { for (let i = 0; i < n; i++) draw(bx + r() * bw, by + r() * bh); };
    x.translate(bx, by);
    blotches(x, bw, bh, r, 130, rgb(light), [30, 150], 0.55);
    blotches(x, bw, bh, r, 130, rgb(dark), [25, 130], 0.5);
    grain(x, bw, bh, r, Math.round((bw * bh) / 130), [`rgba(${rgb(light)},.7)`, `rgba(${rgb(dark)},.6)`], [2, 5]);
    x.translate(-bx, -by);
    if (region === 'forest' || region === 'north') { // 풀잎
      x.lineWidth = 2;
      scatter(2600, (px, py) => {
        x.strokeStyle = r() < 0.5 ? `rgba(${rgb(light)},.9)` : `rgba(${rgb(dark)},.8)`;
        x.beginPath(); x.moveTo(px - 6, py - 8); x.lineTo(px, py); x.lineTo(px + 5, py - 10); x.stroke();
      });
      // 해안 모래
      x.strokeStyle = 'rgba(214,190,134,.85)'; x.lineWidth = 16 * k; path(REGIONS[region]); x.stroke();
    }
    if (region === 'crypt') { // 판석
      const cell = 22 * k;
      for (let py = by, row = 0; py < by + bh; py += cell, row++) {
        for (let px = bx - (row % 2) * cell / 2; px < bx + bw; px += cell) {
          x.fillStyle = r() < 0.5 ? `rgba(220,235,225,${r() * 0.2})` : `rgba(30,55,50,${r() * 0.25})`;
          x.fillRect(px + 3, py + 3, cell - 6, cell - 6);
          x.strokeStyle = 'rgba(40,60,55,.55)'; x.lineWidth = 4; x.strokeRect(px, py, cell, cell);
        }
      }
      blotches(x, c.width, c.height, r, 200, '80,120,60', [10, 60], 0.35); // 이끼
    }
    if (region === 'fort' || region === 'throne') { // 갈라진 바위
      x.strokeStyle = region === 'fort' ? 'rgba(25,10,8,.65)' : 'rgba(15,8,25,.65)'; x.lineWidth = 3;
      scatter(650, (px, py) => {
        let dir = r() * 7;
        x.beginPath(); x.moveTo(px, py);
        for (let i = 0; i < 4; i++) { dir += (r() - 0.5) * 1.6; px += Math.cos(dir) * 22; py += Math.sin(dir) * 22; x.lineTo(px, py); }
        x.stroke();
      });
    }
    x.restore();
  }
  // 용암 둘레의 달궈진 땅
  x.lineJoin = x.lineCap = 'round';
  for (const p of LAVA) {
    for (const [width, style] of [[22, 'rgba(255,110,20,.18)'], [12, 'rgba(255,120,20,.35)'], [5, 'rgba(30,12,8,.9)']]) {
      x.strokeStyle = style; x.lineWidth = width * k; path(p); x.stroke();
    }
  }
  // 숲의 물가: 젖은 흙과 모래 둑
  for (const p of POOLS.filter((q) => inside(REGIONS.forest, q[0][0], q[0][1]))) {
    for (const [width, style] of [[15, 'rgba(190,165,110,.7)'], [7, 'rgba(60,45,28,.85)']]) {
      x.strokeStyle = style; x.lineWidth = width * k; path(p); x.stroke();
    }
  }
  // 길: 지역마다 흙·판석 색
  const land = (px, py) => [...ORDER].reverse().find((n) => inside(REGIONS[n], px, py));
  const points = ROAD_POINTS.map((p) => toPx(p.x, p.z));
  const strokes = [[17, 'rgba(25,15,8,.35)'], [13, null], [5, 'rgba(255,240,210,.18)']];
  for (const [width, style] of strokes) {
    for (let i = 1; i < points.length; i++) {
      const region = land((points[i - 1][0] + points[i][0]) / 2, (points[i - 1][1] + points[i][1]) / 2);
      if (!region) continue;
      x.strokeStyle = style ?? ROAD[region]; x.lineWidth = width * k;
      x.beginPath(); x.moveTo(...toC(points[i - 1])); x.lineTo(...toC(points[i])); x.stroke();
    }
  }
  for (let i = 1; i < points.length; i++) { // 길 위 자갈
    const a = toC(points[i - 1]), b = toC(points[i]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    for (let j = 0; j < len / 9; j++) {
      const t = r(), side = (r() - 0.5) * 15 * k;
      const px = a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / len) * side;
      const py = a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / len) * side;
      x.fillStyle = r() < 0.5 ? 'rgba(40,25,15,.35)' : 'rgba(255,238,205,.4)';
      x.beginPath(); x.ellipse(px, py, 2 + r() * 5, 2 + r() * 3, r() * 3, 0, 7); x.fill();
    }
  }
  return { texture: toTexture(c, false), rect: { x: at([AREA.x, AREA.y])[0], z: at([AREA.x, AREA.y])[1], w: AREA.w * PX, h: AREA.h * PX } };
}

// 윤곽선을 잘게 나눠 울퉁불퉁하게
function jag(poly, r, amp, step = 20) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(len / step));
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    for (let j = 0; j < n; j++) {
      const t = j / n, off = j ? (r() - 0.5) * amp : 0;
      out.push([a[0] + (b[0] - a[0]) * t + nx * off, a[1] + (b[1] - a[1]) * t + ny * off]);
    }
  }
  return out;
}

const shapeOf = (poly) => new THREE.Shape(poly.map((p) => { const [x, z] = at(p); return new THREE.Vector2(x, -z); }));

// 윗면은 구운 지도, 옆면은 월드 좌표 기준 절벽 텍스처
function slab(poly, y0, y1, rect, bevel) {
  const geo = new THREE.ExtrudeGeometry(shapeOf(poly), { depth: y1 - y0 - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y0 + bevel, 0);
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.abs(n.getY(i)) > 0.9) uv.setXY(i, (x - rect.x) / rect.w, 1 - (z - rect.z) / rect.h);
    else uv.setXY(i, (Math.abs(n.getX(i)) > Math.abs(n.getZ(i)) ? z : x) / 3, y / 3);
  }
  return geo;
}

export function buildTerrainMesh() {
  const group = new THREE.Group();
  group.name = 'terrain';
  const r = rng(52);
  const { texture, rect } = bake();
  const cliffTex = strataTexture(53, '#d6d6d6'), rockTex = rockTexture(54, '#d4d4d4'), brick = brickTexture(55, '#d0d0d0');
  const std = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.95, ...opts });
  const top = std({ map: texture, bumpMap: texture, bumpScale: 1 });
  const side = Object.fromEntries(Object.entries(CLIFF).map(([k, color]) => [k, std({ color, map: cliffTex, bumpMap: cliffTex, bumpScale: 2, flatShading: true })]));
  const masonry = Object.fromEntries(Object.entries(CLIFF).map(([k, color]) => [k, std({ color: new THREE.Color(color).multiplyScalar(1.15), map: brick, bumpMap: brick, bumpScale: 2 })]));
  const add = (geo, mat, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast; m.receiveShadow = true;
    group.add(m);
    return m;
  };
  ORDER.forEach((region, i) => {
    // 이웃 지역과 윗면이 겹쳐 깜빡이지 않게 아주 조금씩 다르게 쌓는다
    add(slab(jag(REGIONS[region], r, 8), -0.6, BASE[region] + i * 0.002, rect, 0.08), [top, side[region]]);
  });
  for (const p of PLATFORMS) {
    const edge = p.straight ? p.poly : jag(p.poly, r, 5, 14);
    add(slab(edge, BASE[p.region] - 0.1, p.h, rect, 0.07), [top, p.straight ? masonry[p.region] : side[p.region]]);
  }
  // 계단: 디딤돌을 층층이 쌓고 양옆에 비스듬한 돌 난간 (다리는 props·desert가 만든다)
  const step = std({ color: 0xffffff, map: brick, bumpMap: brick, bumpScale: 2 });
  for (const st of STAIRS) {
    if (st.bridge) continue;
    const region = ORDER.filter((n) => inside(REGIONS[n], ...st.b)).pop() ?? 'fort';
    const tread = step.clone(), rail = step.clone();
    tread.color.set(CLIFF[region]).multiplyScalar(2);
    rail.color.set(CLIFF[region]).multiplyScalar(1.1);
    const [ax, az] = at(st.a), [bx, bz] = at(st.b);
    const len = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(-(bz - az), bx - ax);
    const width = st.w * PX, rise = st.to - st.from, base = st.from - 0.4;
    const n = Math.max(4, Math.round(rise / 0.13));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, h = st.from + (rise * (i + 1)) / n - base;
      const m = add(new THREE.BoxGeometry(len / n + 0.01, h, width), tread);
      m.position.set(ax + (bx - ax) * t, base + h / 2, az + (bz - az) * t);
      m.rotation.y = yaw;
    }
    for (const side of [-1, 1]) {
      const ox = (-(bz - az) / len) * side * (width / 2 + 0.07), oz = ((bx - ax) / len) * side * (width / 2 + 0.07);
      const slope = add(new THREE.BoxGeometry(Math.hypot(len, rise), 0.24, 0.14), rail);
      slope.position.set((ax + bx) / 2 + ox, (st.from + st.to) / 2 + 0.07, (az + bz) / 2 + oz);
      slope.rotation.set(0, yaw, Math.atan2(rise, len), 'YZX');
      for (const [px, pz, y] of [[ax, az, st.from], [bx, bz, st.to]]) {
        add(new THREE.BoxGeometry(0.22, 0.62, 0.22), rail).position.set(px + ox, y + 0.11, pz + oz);
      }
    }
  }
  const surface = (poly, y, mat) => {
    const geo = new THREE.ShapeGeometry(shapeOf(poly));
    const m = add(geo, mat, false);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    return m;
  };
  const water = std({ color: 0x2a7f88, emissive: 0x08282c, roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.86 });
  for (const p of POOLS) {
    const [cx, cy] = [0, 1].map((k) => p.reduce((sum, q) => sum + q[k], 0) / p.length);
    const base = inside(REGIONS.forest, cx, cy) ? BASE.forest : BASE.crypt;
    surface(jag(p, r, 6), base + 0.035, water);
  }
  const lava = new THREE.MeshBasicMaterial({ map: lavaTexture() });
  for (const p of LAVA) surface(jag(p, r, 6, 12), BASE.fort + 0.03, lava);

  // 바위산: 각진 뿔 여러 개를 겹친다
  const PEAK_COLOR = { gray: 0x95918a, brown: 0x8b7160, basalt: 0x74483e, obsidian: 0x64497f };
  const mats = Object.fromEntries(Object.entries(PEAK_COLOR).map(([k, color]) => [k, std({ color, map: rockTex, bumpMap: rockTex, bumpScale: 2, flatShading: true })]));
  const cone = (px, py, base, rad, h, mat) => {
    const geo = new THREE.ConeGeometry(rad, h, 6, 3);
    const pos = geo.attributes.position;
    const moved = new Map();
    for (let i = 0; i < pos.count; i++) {
      const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((n) => n.toFixed(2)).join();
      if (!moved.has(key)) {
        const tip = pos.getY(i) > h / 2 - 0.01;
        moved.set(key, tip ? [0, 0, 0] : [(r() - 0.5) * rad * 0.55, (r() - 0.5) * h * 0.16, (r() - 0.5) * rad * 0.55]);
      }
      const [dx, dy, dz] = moved.get(key);
      pos.setXYZ(i, pos.getX(i) + dx, pos.getY(i) + dy, pos.getZ(i) + dz);
    }
    const flat = geo.toNonIndexed();
    flat.computeVertexNormals();
    const m = add(flat, mat);
    const [x, z] = at([px, py]);
    m.position.set(x, base + h / 2 - 0.15, z);
    m.rotation.y = r() * 6;
  };
  PEAKS.forEach(([px, py, radius, h, kind], i) => {
    const under = ORDER.filter((n) => inside(REGIONS[n], px, py)).pop();
    const base = under ? BASE[under] : -0.1;
    const rad = radius * PX * (kind === 'obsidian' ? 0.75 : 0.85);
    cone(px, py, base, rad, h + (under ? 0 : 0.5), mats[kind]);
    for (let j = 0; j < 4; j++) {
      const a = hash(i, j) * Math.PI * 2, d = radius * (0.55 + hash(j, i) * 0.3);
      cone(px + Math.cos(a) * d, py + Math.sin(a) * d, base, rad * (0.4 + r() * 0.25), h * (0.3 + r() * 0.35), mats[kind]);
    }
  });
  return group;
}

// 식어 가는 검은 껍질 사이로 밝게 흐르는 용암
function lavaTexture() {
  const r = rng(56);
  const [c, x] = canvas(256);
  x.fillStyle = '#ff7a12'; x.fillRect(0, 0, 256, 256);
  blotches(x, 256, 256, r, 60, '255,225,90', [10, 50], 0.8);
  blotches(x, 256, 256, r, 40, '190,30,5', [10, 40], 0.7);
  grain(x, 256, 256, r, 500, ['rgba(60,15,5,.8)', 'rgba(255,245,170,.8)'], [2, 7]);
  const t = toTexture(c);
  t.repeat.set(0.4, 0.4);
  return t;
}
