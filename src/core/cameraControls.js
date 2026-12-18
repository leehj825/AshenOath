// 3/4 쿼터뷰 카메라 제어: 휠/핀치 확대, 드래그/키보드平移, F/R 맵 맞춤·초기화, focusOn 부드러운 이동
import { CONFIG } from '../config.js';

// 순수 헬퍼: 전체 맵이 뷰포트에 담기는 배율 (맵이 클수록 작게, 0.3..2.5 클램프)
export function computeFitZoom(mapW, mapH, viewW, viewH) {
  if (!(mapW > 0) || !(mapH > 0) || !(viewW > 0) || !(viewH > 0)) return 1;
  const z = Math.min(viewW / mapW, viewH / mapH);
  return Math.min(2.5, Math.max(0.3, z));
}

// ease-out 감속 보간 (0..1 입력 → 0..1 출력)
export function easeOut(t) {
  const c = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - c, 3);
}

// 선형 보간
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createCameraControls(scene, canvas, bounds) {
  const DRAG_PX = 5;
  const pointers = new Map();
  const lastMap = { w: CONFIG.campaign.mapW, h: CONFIG.campaign.mapH };
  const focus = { active: false, fromX: 0, fromZ: 0, toX: 0, toZ: 0, elapsed: 0, duration: 0.35 };

  function viewSize() {
    return {
      w: canvas.clientWidth || window.innerWidth,
      h: canvas.clientHeight || window.innerHeight,
    };
  }
  function mapCenter() {
    return { x: lastMap.w / 2, z: lastMap.h / 2 };
  }
  function moveTarget(x, z) {
    const t = scene.userData.target;
    if (bounds) {
      x = Math.min(bounds.maxX, Math.max(bounds.minX, x));
      z = Math.min(bounds.maxZ, Math.max(bounds.minZ, z));
    }
    scene.setTarget(x, t.y, z);
  }
  function cancelFocus() {
    focus.active = false;
  }
  // 타일 (x, y)를 화면 중앙으로 duration초간 ease-out 이동 예약
  function focusOn(x, y, duration = 0.35) {
    const t = scene.userData.target;
    focus.fromX = t.x;
    focus.fromZ = t.z;
    focus.toX = x * CONFIG.TILE;
    focus.toZ = y * CONFIG.TILE;
    focus.elapsed = 0;
    focus.duration = duration > 0 ? duration : 0.35;
    focus.active = true;
  }
  // lastMap 갱신 후 전체 맵에 맞춰 확대/축소하고 맵 중심에 이동
  function fitToMap(width, height) {
    cancelFocus();
    if (width) lastMap.w = width;
    if (height) lastMap.h = height;
    const v = viewSize();
    scene.setZoom(computeFitZoom(lastMap.w, lastMap.h, v.w, v.h));
    const c = mapCenter();
    moveTarget(c.x, c.z);
  }
  // 배율 1로 복원하고 맵 중심으로 이동
  function resetView() {
    cancelFocus();
    scene.setZoom(1);
    const c = mapCenter();
    moveTarget(c.x, c.z);
  }

  // --- 확대 (스크롤 휠 + 핀치) ---
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    scene.setZoom(scene.getZoom() - Math.sign(e.deltaY) * 0.08);
  }, { passive: false });

  // --- 드래그/키보드平移 (마우스·터치·화살표·WASD) ---
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (pointers.size === 2) {
      const others = [...pointers.values()].filter((o) => o !== p);
      const d0 = Math.hypot(others[0].x - e.clientX, others[0].y - e.clientY);
      p.x = e.clientX; p.y = e.clientY;
      if (d0 > 0) scene.setZoom(scene.getZoom() * (d0 / Math.max(d0, 1)));
      return;
    }
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    cancelFocus();
    p.x = e.clientX; p.y = e.clientY;
    const t = scene.userData.target;
    moveTarget(t.x + dx * 0.01, t.z + dy * 0.01);
  });
  const endPointer = (e) => pointers.delete(e.pointerId);
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    const step = DRAG_PX * 0.02;
    const t = scene.userData.target;
    switch (key) {
      case 'arrowup': case 'w': cancelFocus(); moveTarget(t.x, t.z - step); break;
      case 'arrowdown': case 's': cancelFocus(); moveTarget(t.x, t.z + step); break;
      case 'arrowleft': case 'a': cancelFocus(); moveTarget(t.x - step, t.z); break;
      case 'arrowright': case 'd': cancelFocus(); moveTarget(t.x + step, t.z); break;
      case 'f': case 'home': fitToMap(lastMap.w, lastMap.h); break;
      case 'r': resetView(); break;
    }
  });

  // 프레임당 focusOn 애니메이션 진행 (update 호출로 감속 보간)
  function update(dt) {
    if (!focus.active) return;
    focus.elapsed += dt;
    const t = Math.min(1, focus.elapsed / focus.duration);
    const e = easeOut(t);
    moveTarget(lerp(focus.fromX, focus.toX, e), lerp(focus.fromZ, focus.toZ, e));
    if (t >= 1) focus.active = false;
  }

  return { fitToMap, resetView, focusOn, update, getLastMap: () => ({ ...lastMap }) };
}

export default createCameraControls;
