// 대사창용 치비 흉상 초상화: 오프스크린 WebGL 렌더러로 한 번 찍어 dataURL 캐시에 보관한다.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { buildFigure } from '../entities/rig/figure.js';
import { lookForMember } from '../entities/partyLook.js';
import { createHeroFigure } from '../entities/heroModels.js';

const cache = new Map();
const fullCache = new Map();
let renderer = null;
let scene = null;
let camera = null;

function ensureRenderer() {
  if (renderer) return true;
  if (typeof document === 'undefined' || typeof WebGLRenderingContext === 'undefined') return false;
  try {
    const P = CONFIG.portrait;
    const canvas = document.createElement('canvas');
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(P.size, P.size, false);
    renderer.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(P.fov, 1, P.near, P.far);
    const light = new THREE.DirectionalLight(0xffffff, P.lightIntensity);
    light.position.set(P.lightPos.x, P.lightPos.y, P.lightPos.z);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, P.ambientIntensity));
    return true;
  } catch (e) {
    renderer = null;
    scene = null;
    camera = null;
    return false;
  }
}

export function renderPortrait(charId) {
  if (cache.has(charId)) return cache.get(charId);
  let url = null;
  try {
    if (!charId || !ensureRenderer()) return cacheSet(cache, charId, null);
    const look = lookForMember({ charId });
    if (!look) return cacheSet(cache, charId, null);
    const P = CONFIG.portrait;
    const hero = createHeroFigure(charId);
    const f = hero ?? buildFigure(look);
    if (hero) f.root.scale.setScalar(1);
    const headY = hero ? hero.headY : f.hipsRest + f.dims.waist + f.dims.chest + f.dims.neck + f.dims.headR;
    camera.position.set(0, headY + P.camHeight, P.camDist);
    camera.lookAt(0, headY, 0);
    scene.add(f.root);
    try {
      renderer.render(scene, camera);
      url = renderer.domElement.toDataURL('image/png');
    } finally {
      scene.remove(f.root);
      if (!hero) disposeFigure(f);
    }
  } catch (e) {
    url = null;
  }
  return cacheSet(cache, charId, url);
}

export function renderFullBody(charId) {
  if (fullCache.has(charId)) return fullCache.get(charId);
  let url = null;
  const P = CONFIG.portrait;
  const fw = P.size;
  const fh = Math.round((P.size * 4) / 3);
  try {
    if (!charId || !ensureRenderer()) return cacheSet(fullCache, charId, null);
    const look = lookForMember({ charId });
    if (!look) return cacheSet(fullCache, charId, null);
    const hero = createHeroFigure(charId);
    const f = hero ?? buildFigure(look);
    if (hero) f.root.scale.setScalar(1);
    // 보일 높이 = headTop * 1.15, 그에 맞는 거리로 전신 프레이밍.
    const half = (f.headTop * 1.15) / 2;
    const dist = half / Math.tan(((P.fov * Math.PI) / 180) / 2);
    renderer.setSize(fw, fh, false);
    camera.aspect = fw / fh;
    camera.updateProjectionMatrix();
    camera.position.set(0, f.headTop / 2, dist);
    camera.lookAt(0, f.headTop / 2, 0);
    scene.add(f.root);
    try {
      renderer.render(scene, camera);
      url = renderer.domElement.toDataURL('image/png');
    } finally {
      scene.remove(f.root);
      if (!hero) disposeFigure(f);
      renderer.setSize(P.size, P.size, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
    }
  } catch (e) {
    url = null;
  }
  return cacheSet(fullCache, charId, url);
}

function disposeFigure(f) {
  f.root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const m = o.material;
    if (Array.isArray(m)) m.forEach((x) => x.dispose());
    else if (m) m.dispose();
  });
}

function cacheSet(map, charId, url) {
  map.set(charId, url);
  return url;
}
