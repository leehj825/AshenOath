// Three.js 렌더러, 3/4 카메라, 권역별 조명
import * as THREE from 'three';
import { CONFIG } from '../config.js';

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

  function setTarget(x, y, z) {
    const target = new THREE.Vector3(x, y, z);
    scene.userData.target = target;
    camera.position.set(
      target.x + CONFIG.camera.offset.x,
      target.y + CONFIG.camera.offset.y,
      target.z + CONFIG.camera.offset.z,
    );
    camera.lookAt(target);
  }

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
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }

  function render() {
    renderer.render(scene, camera);
  }

  setZone('ashfield');
  setTarget(0, 0, 0);
  resize();

  return { renderer, scene, camera, light, render, resize, setZone, setTarget };
}

export default createScene;
