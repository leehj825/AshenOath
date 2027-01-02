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
  // 월드맵 섬의 그림자 (전투 조명은 그림자를 만들지 않는다)
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, 1, CONFIG.camera.near, CONFIG.camera.far);

  const light = new THREE.DirectionalLight();
  light.position.set(6, 12, 4);
  const ambient = new THREE.AmbientLight();
  scene.add(light, ambient);
  scene.userData.ambient = ambient;

  let zoom = 1;
  let offset = CONFIG.camera.offset;
  let fogBase = 0;
  function setTarget(x, y, z) {
    const target = new THREE.Vector3(x, y, z);
    scene.userData.target = target;
    camera.position.set(
      target.x + offset.x * zoom,
      target.y + offset.y * zoom,
      target.z + offset.z * zoom,
    );
    camera.lookAt(target);
    // 멀리 볼수록 안개를 옅게 해서 전체 보기에서도 맵이 보이게 한다
    if (scene.fog) scene.fog.density = fogBase / Math.max(1, zoom);
  }
  // 화면별 카메라 각도 (전투: 쿼터뷰, 월드맵: 정면)
  function setView(next) {
    offset = next || CONFIG.camera.offset;
    const t = scene.userData.target;
    setTarget(t.x, t.y, t.z);
  }
  function getTarget() { return scene.userData.target; }
  // zoom: 배율 (작을수록 가까이). 현재 target 유지.
  function setZoom(z) {
    zoom = Math.min(CONFIG.camera.maxZoom, Math.max(CONFIG.camera.minZoom, z));
    const t = scene.userData.target;
    setTarget(t.x, t.y, t.z);
  }
  function getZoom() { return zoom; }

  function setZone(name) {
    const z = CONFIG.zones[name];
    if (!z) return;
    scene.background = new THREE.Color(z.sky);
    fogBase = z.fogDensity;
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

  return { renderer, scene, camera, light, render, resize, setZone, setTarget, getTarget, setView, setZoom, getZoom };
}

export default createScene;
