// 카일런 리깅 GLB 모델 로드/클론 (three 렌더)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { BONES } from './rig/rig.js';

const HERO_URL = new URL('../assets/Kylen_rigged.glb', import.meta.url).href;
let heroPromise = null;
let heroGltf = null;

export function preloadHeroModels() {
  if (heroPromise) return heroPromise;
  heroPromise = new Promise((resolve) => {
    new GLTFLoader().load(
      HERO_URL,
      (gltf) => { heroGltf = gltf; resolve(); },
      undefined,
      (err) => { console.warn('hero model load failed', err); resolve(); },
    );
  });
  return heroPromise;
}

export function createHeroFigure(charId) {
  if (charId !== 'kailen' || !heroGltf) return null;
  const root = clone(heroGltf.scene);
  root.scale.setScalar(1.18);
  const j = {};
  for (const name of BONES) j[name] = root.getObjectByName(name);
  const hips = j.hips;
  const hipsRest = hips.position.y;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const toLambert = (m) => new THREE.MeshLambertMaterial({ map: m?.map ?? null });
    o.material = Array.isArray(o.material) ? o.material.map(toLambert) : toLambert(o.material);
  });
  return { root, j, hips, hipsRest, dims: {} };
}
