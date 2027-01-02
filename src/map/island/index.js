// 코드로 짓는 월드 섬. 한 번 만들어 계속 쓴다. 실패하면 null → worldMap은 기존 복셀 섬을 쓴다.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildDesert } from './desert.js';
import { buildTerrainMesh } from './mesh.js';
import { buildProps, buildWater } from './props.js';
import { heightAt } from './terrain.js';

// 움직이지 않는 메시를 재질별로 합쳐 그리기 횟수를 줄인다
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map();
  const old = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.animate || Array.isArray(o.material) && o.material.length > 1) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (mat.transparent || !o.geometry.attributes.uv) return;
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const name of Object.keys(geo.attributes)) {
      if (!['position', 'normal', 'uv', ...(mat.vertexColors ? ['color'] : [])].includes(name)) geo.deleteAttribute(name);
    }
    geo.applyMatrix4(o.matrixWorld);
    const key = `${mat.uuid}:${o.castShadow}`;
    if (!buckets.has(key)) buckets.set(key, { mat, cast: o.castShadow, list: [] });
    buckets.get(key).list.push(geo);
    old.push(o);
  });
  for (const o of old) o.removeFromParent();
  for (const { mat, cast, list } of buckets.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(list), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    root.add(mesh);
    for (const g of list) g.dispose();
  }
  return root;
}

let island = null;

export function getIsland() {
  if (island !== null) return island || null;
  try {
    const object = new THREE.Group();
    object.name = 'codeIsland';
    const desert = buildDesert();
    const props = buildProps();
    object.add(desert, buildTerrainMesh(), props, buildWater());
    mergeStatic(object);
    let time = 0;
    island = {
      object,
      height: heightAt,
      update(dt) {
        time += dt;
        desert.userData.update(time);
        props.userData.flames.forEach((f, i) => { f.rotation.y = time * 2 + i; f.position.x += Math.sin(time * 9 + i) * 0.0008; });
      },
    };
  } catch (e) {
    console.warn('섬을 만들지 못했습니다.', e);
    island = false;
  }
  return island || null;
}
