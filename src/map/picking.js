// 화면 클릭을 타일 좌표로 변환하는 레이캐스터 피커
import * as THREE from 'three';

export function createPicker(camera, canvas, mapGroup, getUnits = () => []) {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(mapGroup.children, false);
    // 유닛 몸통을 누르면 뒤 타일이 아니라 그 유닛의 타일을 고른다
    const units = getUnits().filter((e) => e.mesh.visible);
    const body = raycaster.intersectObjects(units.map((e) => e.mesh), true)[0];
    if (body && (hits.length === 0 || body.distance < hits[0].distance)) {
      const hit = units.find((e) => e.mesh === body.object.parent);
      if (hit) return { x: hit.unit.x, y: hit.unit.y };
    }
    if (hits.length === 0) return null;
    const tile = hits[0].object.userData;
    return { x: tile.tileX, y: tile.tileY };
  }

  return pick;
}
