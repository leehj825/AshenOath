// 월드 섬 GLB 로더. 실패하면 null → worldMap은 기존 복셀 섬을 쓴다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MODEL_SCALE, buildHeightField } from './worldModelLayout.js';

const URL_ = new URL('../assets/world_island.glb', import.meta.url).href;
let model = null;
let loading = null;

export function preloadWorldModel() {
  loading ??= new GLTFLoader().loadAsync(URL_).then((gltf) => {
    let mesh = null;
    gltf.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
    const height = buildHeightField(mesh.geometry.attributes.position.array, mesh.geometry.index?.array);
    gltf.scene.scale.setScalar(MODEL_SCALE);
    gltf.scene.name = 'worldModel';
    model = { object: gltf.scene, height };
    return model;
  }).catch((e) => {
    console.warn('월드 모델을 불러오지 못했습니다.', e);
    return null;
  });
  return loading;
}

export const getWorldModel = () => model;

// 섬 둘레의 바다. 모델 바닥이 살짝 잠기는 높이에 깐다.
export function buildSea(disposables) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0x2f5f86, roughness: 0.6, metalness: 0.1 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.08; // 사막 길(약 0.23)보다 낮아야 길이 잠기지 않는다
  mesh.name = 'worldSea';
  disposables.push(mesh);
  return mesh;
}
