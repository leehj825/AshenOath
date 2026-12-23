// 렌더: 권역별 안개/배경 & 날아오르는 재·불똥 입자, 횃불 강도 따라 깜빡이는 온화한 점광원 (three)
import * as THREE from 'three';
import { CONFIG } from '../config.js';

// grey-brown, dark green, blue-black, red-orange, black-red
const ZONE_PALETTES = [
  { sky: 0x2b2822, fog: 0x2b2822 },
  { sky: 0x14241a, fog: 0x14241a },
  { sky: 0x0a1424, fog: 0x0a1424 },
  { sky: 0x2a1410, fog: 0x2a1410 },
  { sky: 0x1a0808, fog: 0x1a0808 },
];

const WARM = new THREE.Color(0xff8844);
const RISE = 0.6;
const ASH_TOP = 7;

export function createAtmosphere(scene, zoneIndex, size = { w: 12, h: 12 }) {
  const w = size.w, h = size.h;
  const spanX = w - 1;
  const spanZ = h - 1;
  const emberCount = Math.round((140 * w * h) / 144);
  const ashCount = Math.round((60 * w * h) / 144);

  const torchMax = CONFIG.torch.max;
  const baseIntensity = CONFIG.zones.ashfield.lightIntensity;
  const lightColor = CONFIG.zones.ashfield.lightColor;

  // 저녁 분위기: 권역 팔레트를 따뜻한 색으로 살짝 비틀어 준다.
  const palette = ZONE_PALETTES[zoneIndex] || ZONE_PALETTES[0];
  scene.background = new THREE.Color(palette.sky).lerp(WARM, 0.08);
  scene.fog = new THREE.FogExp2(new THREE.Color(palette.fog).lerp(WARM, 0.08), CONFIG.zones.ashfield.fogDensity);

  // 저무는 햇빛: 장면의 DirectionalLight 색/높이를 조정한다 (scene.js는 건드리지 않는다).
  scene.traverse((o) => {
    if (o.isDirectionalLight) {
      o.color.lerp(WARM, 0.18);
      o.position.y *= 0.8;
    }
  });

  const light = new THREE.PointLight(lightColor, 0, 18, 1.6);
  scene.add(light);

  // 불똥(embers): 바닥에서 위로 떠오른다.
  const ePos = new Float32Array(emberCount * 3);
  const eSeed = new Float32Array(emberCount * 2);
  for (let i = 0; i < emberCount; i++) {
    ePos[i * 3] = Math.random() * spanX;
    ePos[i * 3 + 1] = Math.random() * ASH_TOP;
    ePos[i * 3 + 2] = Math.random() * spanZ;
    eSeed[i * 2] = Math.random() * Math.PI * 2;
    eSeed[i * 2 + 1] = 0.4 + Math.random() * 0.8;
  }
  ePos[0] = 0; ePos[3] = spanX; // 전역 스팬 보정을 위한 구석 고정
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  const eMat = new THREE.PointsMaterial({ color: lightColor, size: 0.12, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
  const embers = new THREE.Points(eGeo, eMat);
  scene.add(embers);

  // 재(ash): 위에서 천천히 내려앉으며 옆으로 흩날린다.
  const aPos = new Float32Array(ashCount * 3);
  const aSeed = new Float32Array(ashCount * 2);
  for (let i = 0; i < ashCount; i++) {
    aPos[i * 3] = Math.random() * spanX;
    aPos[i * 3 + 1] = Math.random() * ASH_TOP;
    aPos[i * 3 + 2] = Math.random() * spanZ;
    aSeed[i * 2] = Math.random() * Math.PI * 2;
    aSeed[i * 2 + 1] = 0.4 + Math.random() * 0.8;
  }
  const aGeo = new THREE.BufferGeometry();
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const aMat = new THREE.PointsMaterial({ color: 0x8a8a86, size: 0.25, transparent: true, opacity: 0.25, depthWrite: false });
  const ash = new THREE.Points(aGeo, aMat);
  scene.add(ash);

  const layers = [
    { obj: embers, geo: eGeo, mat: eMat },
    { obj: ash, geo: aGeo, mat: aMat },
  ];

  let elapsed = 0;

  function update(dt, torchLevel) {
    elapsed += dt;
    const lvl = Math.max(0, Math.min(torchMax, torchLevel)) / torchMax;
    const flicker = 0.85 + Math.sin(elapsed * 14) * 0.15;
    light.intensity = baseIntensity * lvl * flicker;
    light.position.y = 2 + Math.sin(elapsed * 5) * 0.2;

    for (let i = 0; i < emberCount; i++) {
      const s = eSeed[i * 2], r = eSeed[i * 2 + 1];
      ePos[i * 3] += Math.sin(elapsed * s + r) * 0.004;
      ePos[i * 3 + 1] += dt * RISE * r;
      ePos[i * 3 + 2] += Math.cos(elapsed * s) * 0.004;
      if (ePos[i * 3 + 1] > ASH_TOP) ePos[i * 3 + 1] = 0;
    }
    eGeo.attributes.position.needsUpdate = true;
    eMat.opacity = 0.4 + 0.3 * lvl;

    for (let i = 0; i < ashCount; i++) {
      const s = aSeed[i * 2], r = aSeed[i * 2 + 1];
      aPos[i * 3] += Math.cos(elapsed * s) * 0.003;
      aPos[i * 3 + 1] -= dt * 0.3 * r;
      aPos[i * 3 + 2] += Math.sin(elapsed * s) * 0.003;
      if (aPos[i * 3 + 1] < 0) aPos[i * 3 + 1] = ASH_TOP;
    }
    aGeo.attributes.position.needsUpdate = true;
  }

  function dispose() {
    scene.remove(light);
    for (const l of layers) {
      scene.remove(l.obj);
      l.geo.dispose();
      l.mat.dispose();
    }
    light.dispose();
  }

  return { update, dispose };
}
