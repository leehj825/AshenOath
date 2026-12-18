// 카메라 줌/패닝: 휠 줌, 드래그 패닝, 두 손가락 핀치, 방향키/WASD, +/- 키
// 드래그 직후에는 click 이벤트를 막아 타일 선택이 오작동하지 않게 한다.
const DRAG_PX = 5;

export function createCameraControls(scene, canvas, bounds) {
  const cam = scene.camera;
  const pointers = new Map();
  let dragged = false;
  let pinchDist = 0;
  const keys = new Set();

  // 화면 이동량(px) -> 지면 이동량. 카메라 yaw 기준 right/forward 벡터 사용.
  function pan(dxPx, dyPx) {
    const t = scene.scene.userData.target;
    const dist = cam.position.distanceTo(t);
    const worldPerPx = (2 * dist * Math.tan((cam.fov * Math.PI) / 360)) / canvas.clientHeight;
    const fx = -cam.position.x + t.x, fz = -cam.position.z + t.z;
    const fl = Math.hypot(fx, fz) || 1;
    const fwd = { x: fx / fl, z: fz / fl };
    const right = { x: -fwd.z, z: fwd.x };
    // 드래그한 방향으로 지도가 따라오도록 반대로 이동
    moveTarget(
      t.x - right.x * dxPx * worldPerPx + fwd.x * dyPx * worldPerPx * 1.4,
      t.z - right.z * dxPx * worldPerPx + fwd.z * dyPx * worldPerPx * 1.4,
    );
  }
  function moveTarget(x, z) {
    const t = scene.scene.userData.target;
    if (bounds) {
      x = Math.min(bounds.maxX, Math.max(bounds.minX, x));
      z = Math.min(bounds.maxZ, Math.max(bounds.minZ, z));
    }
    scene.setTarget(x, t.y, z);
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
    if (pointers.size === 1) dragged = false;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      dragged = true;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size === 1) {
      if (!dragged && Math.hypot(p.x - p.sx, p.y - p.sy) < DRAG_PX) return;
      dragged = true;
      pan(dx, dy);
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0 && d > 0) scene.setZoom(scene.getZoom() * (pinchDist / d));
      pinchDist = d;
    }
  });
  function release(e) {
    pointers.delete(e.pointerId);
    pinchDist = 0;
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  // 드래그 후 발생하는 click 차단 (main.js의 click 핸들러보다 먼저 등록되어야 함)
  canvas.addEventListener('click', (e) => {
    if (dragged) { e.stopImmediatePropagation(); dragged = false; }
  }, true);

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    scene.setZoom(scene.getZoom() * Math.exp(e.deltaY * 0.0012));
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === '+' || k === '=') scene.setZoom(scene.getZoom() * 0.85);
    else if (k === '-' || k === '_') scene.setZoom(scene.getZoom() / 0.85);
    else if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      keys.add(k);
      if (k.startsWith('arrow')) e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());

  // 매 프레임 호출: 키 입력 패닝
  function update(dt) {
    if (!keys.size) return;
    const speed = 600 * dt; // px/s 상당
    let dx = 0, dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx += speed;
    if (keys.has('arrowright') || keys.has('d')) dx -= speed;
    if (keys.has('arrowup') || keys.has('w')) dy += speed;
    if (keys.has('arrowdown') || keys.has('s')) dy -= speed;
    if (dx || dy) pan(dx, dy);
  }

  return { update, wasDragged: () => dragged };
}

export default createCameraControls;
