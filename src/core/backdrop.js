// 컷신 배경: 코드로 만든 함락된 왕도 실루엣, 달, 불씨 (three)
import * as THREE from 'three';

function gradientTexture() {
  const c = document.createElement('canvas'); c.width = 16; c.height = 256;
  const g = c.getContext('2d').createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#12122e'); g.addColorStop(0.55, '#3a1a30'); g.addColorStop(1, '#b84a1a');
  c.getContext('2d').fillStyle = g; c.getContext('2d').fillRect(0, 0, 16, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildRuinedCity(parent, scene) {
  const group = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: 0x6b6258 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x1c1622 });
  const dark2 = new THREE.MeshLambertMaterial({ color: 0x241a28 });
  const glow = new THREE.MeshBasicMaterial({ color: 0xff9a3a });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); group.add(m); return m; };

  // 돌계단 바닥 띠와, 영웅 뒤를 가로지르는 crenellated 성벽
  add(new THREE.BoxGeometry(16, 0.3, 4.4), stone, 0, -0.15, 0.4);
  add(new THREE.BoxGeometry(16, 2.2, 0.8), stone, 0, 1.1, -1.9);
  for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(1, 0.7, 0.8), stone, -7 + i * 1.75, 2.55, -1.9);
  for (const x of [-5, 0, 5]) { add(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 6), dark2, x, 2.5, -1.5); add(new THREE.SphereGeometry(0.18, 8, 6), glow, x, 2.85, -1.5); }

  // 멀리 빼곡한 폐허 탑·건물 실루엣과 빛나는 창문
  const heights = [9, 6, 11, 5, 8, 10, 6, 9, 7];
  heights.forEach((h, i) => {
    const x = -15 + i * 3.75, z = -15 - (i % 3) * 3.2, w = 2 + (i % 3);
    add(new THREE.BoxGeometry(w, h, w), i % 2 ? dark : dark2, x, h / 2 - 0.2, z);
    if (i % 2 === 0) add(new THREE.ConeGeometry(w * 0.75, 2.2, 4), dark, x, h + 0.9, z);
    if (i % 3 === 0) add(new THREE.SphereGeometry(0.3, 8, 6), glow, x + w / 2 + 0.05, 1.2, z);
    for (let k = 0; k < 2; k++) if ((i + k) % 2 === 0) add(new THREE.PlaneGeometry(0.35, 0.5), glow, x + (k ? -w / 2 - 0.02 : w / 2 + 0.02), 2.5 + k * 2.4, z, );
  });
  // 창문 평면이 벽면에 붙도록 회전 (add 후 보정)
  group.children.forEach(m => { if (m.geometry?.type === 'PlaneGeometry') m.rotation.y = Math.PI / 2; });

  // 창백한 달
  add(new THREE.SphereGeometry(2.2, 20, 16), new THREE.MeshBasicMaterial({ color: 0xe8e4d8 }), 7, 8.5, -26);
  const halo = add(new THREE.SphereGeometry(3.1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xd8d0b8, transparent: true, opacity: 0.16, depthWrite: false }), 7, 8.5, -26.1);

  // 불씨 입자: 천천히 떠오른다 (결정적 배치 — 시드 RNG 오염 방지)
  const hash = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const N = 80, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (hash(i * 3) - 0.5) * 18; pos[i * 3 + 1] = hash(i * 3 + 1) * 6; pos[i * 3 + 2] = -12 + hash(i * 3 + 2) * 12; }
  const eGeo = new THREE.BufferGeometry(); eGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const eMat = new THREE.PointsMaterial({ color: 0xff8c3a, size: 0.11, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
  group.add(new THREE.Points(eGeo, eMat));

  // 깜빡이는 불빛
  const light = new THREE.PointLight(0xff8844, 22, 18, 1.6); light.position.set(-3, 2.5, -4); group.add(light);

  let tex = null;
  if (scene) { tex = gradientTexture(); scene.background = tex; scene.fog = new THREE.FogExp2(0x2a1620, 0.04); }
  parent.add(group);

  let tick = 0;
  const iv = setInterval(() => {
    tick++;
    light.intensity = 22 + Math.sin(tick * 0.37) * 5 + Math.sin(tick * 1.13) * 2;
    const a = eGeo.attributes.position.array;
    for (let i = 0; i < N; i++) { a[i * 3 + 1] += 0.03; a[i * 3] += Math.sin(tick * 0.11 + i) * 0.008; if (a[i * 3 + 1] > 6.5) a[i * 3 + 1] = 0; }
    eGeo.attributes.position.needsUpdate = true;
  }, 120);

  function dispose() {
    clearInterval(iv);
    parent.remove(group);
    const seen = new Set();
    group.traverse(o => {
      if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
      for (const m of (Array.isArray(o.material) ? o.material : [o.material]).filter(Boolean))
        if (!seen.has(m)) { seen.add(m); m.dispose(); }
    });
    tex?.dispose?.();
  }
  return { group, dispose };
}
