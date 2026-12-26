// 월드맵 전용 텍스처 로더: 전투 타일 PNG + 권역별 PNG를 한 번만 불러 캐시한다 (node에서는 null)
import * as THREE from 'three';

// 정적 PNG import 대신 new URL 사용: Vite는 빌드 시 에셋으로 방출하고,
// Node(accept5 등)에서는 URL 객체만 만들 뿐 파일을 읽지 않아 import가 실패하지 않는다.
const URLS = {
  grass: new URL('../assets/textures/grass.png', import.meta.url).href,
  floor: new URL('../assets/textures/floor.png', import.meta.url).href,
  stone: new URL('../assets/textures/stone.png', import.meta.url).href,
  wall: new URL('../assets/textures/wall.png', import.meta.url).href,
  water: new URL('../assets/textures/water.png', import.meta.url).href,
  ash: new URL('../assets/textures/world_ash.png', import.meta.url).href,
  thorn: new URL('../assets/textures/world_thorn.png', import.meta.url).href,
  crypt: new URL('../assets/textures/world_crypt.png', import.meta.url).href,
  ember: new URL('../assets/textures/world_ember.png', import.meta.url).href,
  throne: new URL('../assets/textures/world_throne.png', import.meta.url).href,
};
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
