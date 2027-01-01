// 동료 리깅 GLB 모델 로드/클론 (three 렌더)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { BONES } from './rig/rig.js';

const HEROES = {
  kailen: { url: new URL('../assets/Kylen_rigged.glb', import.meta.url).href, scale: 1.18, height: 0.886, headY: 0.70 },
  bran: { url: new URL('../assets/Brin_rigged.glb', import.meta.url).href, scale: 1.55, height: 0.714, headY: 0.52 },
  seren: { url: new URL('../assets/Seren_rigged.glb', import.meta.url).href, scale: 1.08, height: 0.967, headY: 0.76 },
  borin: { url: new URL('../assets/Borin_rigged.glb', import.meta.url).href, scale: 1.18, height: 0.745, headY: 0.57 },
  kael: { url: new URL('../assets/Kael_rigged.glb', import.meta.url).href, scale: 1.10, height: 0.808, headY: 0.57 },
  mira: { url: new URL('../assets/Mira_rigged.glb', import.meta.url).href, scale: 1.04, height: 1.000, headY: 0.68 },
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
