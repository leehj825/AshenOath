// 코드로 그리는 텍스처 (캔버스). 같은 씨앗이면 항상 같은 그림이 나온다.
import * as THREE from 'three';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export function toTexture(c, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// 알갱이: 밝고 어두운 점을 흩뿌린다
export function grain(x, w, h, r, count, colors, size = [1, 3]) {
  for (let i = 0; i < count; i++) {
    x.fillStyle = colors[(r() * colors.length) | 0];
    const s = size[0] + r() * (size[1] - size[0]);
    x.fillRect(r() * w, r() * h, s, s);
  }
}

// 부드러운 얼룩
export function blotches(x, w, h, r, count, rgb, radius, alpha) {
  for (let i = 0; i < count; i++) {
    const px = r() * w, py = r() * h, rad = radius[0] + r() * (radius[1] - radius[0]);
    const g = x.createRadialGradient(px, py, 0, px, py, rad);
    g.addColorStop(0, `rgba(${rgb},${alpha})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g;
    x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
}

// 가로 지층이 있는 사암 절벽
export function strataTexture(seed, base) {
  const r = rng(seed);
  const [c, x] = canvas(512);
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512;) {
    const h = 14 + r() * 46;
    x.fillStyle = r() < 0.5 ? `rgba(60,30,10,${0.08 + r() * 0.22})` : `rgba(255,225,170,${0.05 + r() * 0.18})`;
    x.fillRect(0, y, 512, h);
    x.strokeStyle = 'rgba(50,25,8,0.45)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, y);
    for (let px = 32; px < 512; px += 32) x.lineTo(px, y + (r() - 0.5) * 8);
    x.lineTo(512, y); x.stroke();
    for (let i = 0; i < 7; i++) { // 세로 균열
      let px = r() * 512, py = y;
      x.beginPath(); x.moveTo(px, py);
      while (py < y + h) { px += (r() - 0.5) * 10; py += 8; x.lineTo(px, py); }
      x.stroke();
    }
    y += h;
  }
  grain(x, 512, 512, r, 5000, ['rgba(255,235,190,.25)', 'rgba(40,20,5,.25)']);
  return toTexture(c);
}

// 얼룩과 잔금이 있는 바위 표면
export function rockTexture(seed, base) {
  const r = rng(seed);
  const [c, x] = canvas(512);
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  blotches(x, 512, 512, r, 90, '255,238,210', [20, 90], 0.3);
  blotches(x, 512, 512, r, 90, '60,42,28', [20, 80], 0.3);
  x.strokeStyle = 'rgba(55,38,25,.5)'; x.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    let px = r() * 512, py = r() * 512, dir = r() * 7;
    x.beginPath(); x.moveTo(px, py);
    for (let s = 0; s < 5; s++) { dir += r() - 0.5; px += Math.cos(dir) * 16; py += Math.sin(dir) * 16; x.lineTo(px, py); }
    x.stroke();
  }
  grain(x, 512, 512, r, 7000, ['rgba(255,240,215,.3)', 'rgba(45,30,18,.3)']);
  return toTexture(c);
}

// 천막 천: 씨실·날실, 얼룩, 솔기
export function canvasClothTexture(seed, base) {
  const r = rng(seed);
  const [c, x] = canvas(512);
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 4) {
    x.fillStyle = r() < 0.5 ? 'rgba(255,245,220,.12)' : 'rgba(60,40,20,.12)';
    x.fillRect(i, 0, 2, 512); x.fillRect(0, i, 512, 1);
  }
  blotches(x, 512, 512, r, 50, '80,52,28', [20, 90], 0.22);
  x.strokeStyle = 'rgba(60,40,20,.5)'; x.lineWidth = 3;
  x.setLineDash([10, 7]);
  for (let i = 64; i < 512; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.stroke(); }
  x.setLineDash([]);
  grain(x, 512, 512, r, 4000, ['rgba(255,240,210,.25)', 'rgba(50,30,15,.25)']);
  return toTexture(c);
}

// 다듬은 돌 벽돌
export function brickTexture(seed, base) {
  const r = rng(seed);
  const [c, x] = canvas(512);
  x.fillStyle = '#4a3523'; x.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    for (let col = -1; col < 5; col++) {
      const bx = col * 128 + (row % 2) * 64 + 3, by = row * 64 + 3;
      x.fillStyle = base; x.fillRect(bx, by, 122, 58);
      x.fillStyle = r() < 0.5 ? `rgba(40,20,5,${r() * 0.25})` : `rgba(255,230,180,${r() * 0.2})`;
      x.fillRect(bx, by, 122, 58);
      x.fillStyle = 'rgba(255,240,205,.35)'; x.fillRect(bx, by, 122, 5);
      x.fillStyle = 'rgba(30,15,5,.35)'; x.fillRect(bx, by + 52, 122, 6);
    }
  }
  grain(x, 512, 512, r, 6000, ['rgba(255,235,190,.22)', 'rgba(40,20,5,.25)']);
  return toTexture(c);
}

export function woodTexture(seed) {
  const r = rng(seed);
  const [c, x] = canvas(256);
  x.fillStyle = '#6b4628'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    x.strokeStyle = r() < 0.5 ? 'rgba(30,15,5,.4)' : 'rgba(210,160,100,.25)';
    x.lineWidth = 1 + r() * 2;
    const y = r() * 256;
    x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(80, y + r() * 8 - 4, 170, y + r() * 8 - 4, 256, y); x.stroke();
  }
  return toTexture(c);
}
