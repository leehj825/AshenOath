// 동료/적 리깅 GLB 모델 로드/클론 (three 렌더)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { BONES } from './rig/rig.js';

const HEROES = {
  kailen: { url: new URL('../assets/Kylen_rigged.glb', import.meta.url).href, scale: 1.185, height: 0.886, headY: 0.70 },
  bran: { url: new URL('../assets/Brin_rigged.glb', import.meta.url).href, scale: 1.60, height: 0.714, headY: 0.52 },
  seren: { url: new URL('../assets/Seren_rigged.glb', import.meta.url).href, scale: 0.97, height: 0.967, headY: 0.76 },
  borin: { url: new URL('../assets/Borin_rigged.glb', import.meta.url).href, scale: 1.235, height: 0.745, headY: 0.57 },
  kael: { url: new URL('../assets/Kael_rigged.glb', import.meta.url).href, scale: 1.19, height: 0.808, headY: 0.57 },
  mira: { url: new URL('../assets/Mira_rigged.glb', import.meta.url).href, scale: 1.10, height: 1.000, headY: 0.68 },
  goblin: { url: new URL('../assets/Goblin_rigged.glb', import.meta.url).href, scale: 0.94, height: 0.918, headY: 0.70 },
  goblin_archer: { url: new URL('../assets/GoblinArcher_rigged.glb', import.meta.url).href, scale: 1.20, height: 0.717, headY: 0.52 },
  goblin_shaman: { url: new URL('../assets/GoblinShaman_rigged.glb', import.meta.url).href, scale: 0.90, height: 1.000, headY: 0.68 },
  orc: { url: new URL('../assets/Orc_rigged.glb', import.meta.url).href, scale: 1.57, height: 0.777, headY: 0.64 },
  skeleton: { url: new URL('../assets/Skeleton_rigged.glb', import.meta.url).href, scale: 1.00, height: 1.000, headY: 0.80 },
  necromancer: { url: new URL('../assets/Necromancer_rigged.glb', import.meta.url).href, scale: 1.29, height: 0.869, headY: 0.70 },
  shield_guard: { url: new URL('../assets/ShieldGuard_rigged.glb', import.meta.url).href, scale: 1.75, height: 0.651, headY: 0.52 },
  ash_priest: { url: new URL('../assets/AshPriest_rigged.glb', import.meta.url).href, scale: 1.40, height: 0.785, headY: 0.58 },
};

let heroPromise = null;
const heroGltfs = {};

export function preloadHeroModels() {
  if (heroPromise) return heroPromise;
  heroPromise = Promise.all(Object.entries(HEROES).map(([id, def]) => new Promise((resolve) => {
    new GLTFLoader().load(
      def.url,
      (gltf) => { heroGltfs[id] = gltf; resolve(); },
      undefined,
      (err) => { console.warn('hero model load failed', id, err); resolve(); },
    );
  })));
  return heroPromise;
}

export function createHeroFigure(charId) {
  const def = HEROES[charId];
  const gltf = def && heroGltfs[charId];
  if (!def || !gltf) return null;
  const root = clone(gltf.scene);
  root.scale.setScalar(def.scale);
  const j = {};
  for (const name of BONES) j[name] = root.getObjectByName(name);
  const hips = j.hips;
  const hipsRest = hips.position.y;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const toStandard = (m) => {
      const map = m?.map ?? null;
      return new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.28 });
    };
    o.material = Array.isArray(o.material) ? o.material.map(toStandard) : toStandard(o.material);
  });
  return { root, j, hips, hipsRest, dims: {}, headTop: def.height, headY: def.headY };
}
