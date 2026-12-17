// 화면 클릭을 타일 좌표로 변환하는 레이캐스터 피커
import * as THREE from 'three';

export function createPicker(camera, canvas, mapGroup) {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(mapGroup.children, false);
    if (hits.length === 0) return null;
    const tile = hits[0].object.userData;
    return { x: tile.tileX, y: tile.tileY };
  }

  return pick;
}
