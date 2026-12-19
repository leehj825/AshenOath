// 렌더: 권역별 안개/배경 & 날아오르는 재·불똥 입자, 횃불 강도 따라 깜빡이는 온화한 점광원 (three)
import * as THREE from 'three';
import { CONFIG } from '../config.js';

const EMBER_COUNT = 140;
const BOUND = 14;
const RISE = 0.6;

// grey-brown, dark green, blue-black, red-orange, black-red
const ZONE_PALETTES = [
  { sky: 0x2b2822, fog: 0x2b2822 },
  { sky: 0x14241a, fog: 0x14241a },
  { sky: 0x0a1424, fog: 0x0a1424 },
  { sky: 0x2a1410, fog: 0x2a1410 },
  { sky: 0x1a0808, fog: 0x1a0808 },
];

export function createAtmosphere(scene, zoneIndex) {
  const palette = ZONE_PALETTES[zoneIndex] || ZONE_PALETTES[0];
  const torchMax = CONFIG.torch.max;
  const baseIntensity = CONFIG.zones.ashfield.lightIntensity;
  const lightColor = CONFIG.zones.ashfield.lightColor;

  scene.background = new THREE.Color(palette.sky);
  scene.fog = new THREE.FogExp2(palette.fog, CONFIG.zones.ashfield.fogDensity);

  const light = new THREE.PointLight(lightColor, 0, 18, 1.6);
  scene.add(light);

  const positions = new Float32Array(EMBER_COUNT * 3);
  const seeds = new Float32Array(EMBER_COUNT * 2);
  for (let i = 0; i < EMBER_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * BOUND;
    positions[i * 3 + 1] = Math.random() * BOUND;
    positions[i * 3 + 2] = (Math.random() - 0.5) * BOUND;
    seeds[i * 2] = Math.random() * Math.PI * 2;
    seeds[i * 2 + 1] = 0.4 + Math.random() * 0.8;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: lightColor,
    size: 0.12,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let elapsed = 0;

  function update(dt, torchLevel) {
    elapsed += dt;
    const lvl = Math.max(0, Math.min(torchMax, torchLevel)) / torchMax;
    const flicker = 0.85 + Math.sin(elapsed * 14) * 0.15;
    light.intensity = baseIntensity * lvl * flicker;
    light.position.y = 2 + Math.sin(elapsed * 5) * 0.2;

    const p = positions;
    for (let i = 0; i < EMBER_COUNT; i++) {
      const s = seeds[i * 2];
      const r = seeds[i * 2 + 1];
      p[i * 3] += Math.sin(elapsed * s + r) * 0.004;
      p[i * 3 + 1] += dt * RISE * r;
      p[i * 3 + 2] += Math.cos(elapsed * s) * 0.004;
      if (p[i * 3 + 1] > BOUND) p[i * 3 + 1] = 0;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = 0.4 + 0.3 * lvl;
  }

  function dispose() {
    scene.remove(light);
    scene.remove(points);
    geo.dispose();
    mat.dispose();
    light.dispose();
  }

  return { update, dispose };
}
