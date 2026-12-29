// 대사창용 치비 흉상 초상화: 오프스크린 WebGL 렌더러로 한 번 찍어 dataURL 캐시에 보관한다.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { buildFigure } from '../entities/rig/figure.js';
import { lookForMember } from '../entities/partyLook.js';

const cache = new Map();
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
    if (!charId || !ensureRenderer()) return cacheSet(charId, null);
    const look = lookForMember({ charId });
    if (!look) return cacheSet(charId, null);
    const P = CONFIG.portrait;
    const f = buildFigure(look);
    const D = f.dims;
    const headY = f.hipsRest + D.waist + D.chest + D.neck + D.headR;
    camera.position.set(0, headY + P.camHeight, P.camDist);
    camera.lookAt(0, headY, 0);
    scene.add(f.root);
    renderer.render(scene, camera);
    url = renderer.domElement.toDataURL('image/png');
    scene.remove(f.root);
  } catch (e) {
    url = null;
  }
  return cacheSet(charId, url);
}

function cacheSet(charId, url) {
  cache.set(charId, url);
  return url;
}
