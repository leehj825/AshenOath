// Three.js 렌더러, 3/4 카메라, 권역별 조명
import * as THREE from 'three';
import { CONFIG } from '../config.js';

// 순수 헬퍼: 화면 크기·비율·픽셀비율(2로 상한) 계산
export function computeViewport(w, h, dpr) {
  const width = Math.max(1, w | 0);
  const height = Math.max(1, h | 0);
  return { w: width, h: height, dpr: Math.min(2, dpr), aspect: width / height };
}

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, 1, CONFIG.camera.near, CONFIG.camera.far);

  const light = new THREE.DirectionalLight();
  light.position.set(6, 12, 4);
  const ambient = new THREE.AmbientLight();
  scene.add(light, ambient);
  scene.userData.ambient = ambient;

  let zoom = 1;
  function setTarget(x, y, z) {
    const target = new THREE.Vector3(x, y, z);
    scene.userData.target = target;
    camera.position.set(
      target.x + CONFIG.camera.offset.x * zoom,
      target.y + CONFIG.camera.offset.y * zoom,
      target.z + CONFIG.camera.offset.z * zoom,
    );
    camera.lookAt(target);
  }
  // zoom: 배율 (작을수록 가까이). 현재 target 유지.
  function setZoom(z) {
    zoom = Math.min(2.5, Math.max(0.3, z));
    const t = scene.userData.target;
    setTarget(t.x, t.y, t.z);
  }
  function getZoom() { return zoom; }

  function setZone(name) {
    const z = CONFIG.zones[name];
    if (!z) return;
    scene.background = new THREE.Color(z.sky);
    scene.fog = new THREE.FogExp2(z.fog, z.fogDensity);
    light.color.set(z.lightColor);
    light.intensity = z.lightIntensity;
    ambient.color.set(z.ambient);
  }

  function resize() {
    const v = computeViewport(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
    renderer.setPixelRatio(v.dpr);
    renderer.setSize(v.w, v.h, false);
    camera.aspect = v.aspect;
    camera.updateProjectionMatrix();
  }

  function render() {
    renderer.render(scene, camera);
  }

  setZone('ashfield');
  setTarget(0, 0, 0);
  resize();

  canvas.style.touchAction = 'none';
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);

  return { renderer, scene, camera, light, render, resize, setZone, setTarget, setZoom, getZoom };
}

export default createScene;
