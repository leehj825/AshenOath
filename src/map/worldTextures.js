// 월드맵 전용 텍스처 로더: 전투 타일 PNG + 권역별 PNG를 한 번만 불러 캐시한다 (node에서는 null)
import * as THREE from 'three';
import grassUrl from '../assets/textures/grass.png';
import floorUrl from '../assets/textures/floor.png';
import stoneUrl from '../assets/textures/stone.png';
import wallUrl from '../assets/textures/wall.png';
import waterUrl from '../assets/textures/water.png';
import ashUrl from '../assets/textures/world_ash.png';
import thornUrl from '../assets/textures/world_thorn.png';
import cryptUrl from '../assets/textures/world_crypt.png';
import emberUrl from '../assets/textures/world_ember.png';
import throneUrl from '../assets/textures/world_throne.png';

const URLS = { grass: grassUrl, floor: floorUrl, stone: stoneUrl, wall: wallUrl, water: waterUrl, ash: ashUrl, thorn: thornUrl, crypt: cryptUrl, ember: emberUrl, throne: throneUrl };
const cache = {};

export function getWorldTex(name) {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
  if (!URLS[name]) return null;
  if (!cache[name]) {
    const t = new THREE.TextureLoader().load(URLS[name]);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    cache[name] = t;
  }
  return cache[name];
}

// 텍스처가 있으면 map을 입히고 색을 1.4배 밝혀(텍스처가 곱해져 어두워지는 것을 막는다) 재질을 만든다
export function texMat(color, name, extra = {}) {
  const map = getWorldTex(name);
  const c = new THREE.Color(color);
  if (map) c.multiplyScalar(1.4);
  return new THREE.MeshStandardMaterial({ color: c, flatShading: true, ...(map ? { map } : {}), ...extra });
}
