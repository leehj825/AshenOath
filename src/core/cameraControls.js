// 카메라 제어: 마우스(왼쪽 회전/오른쪽·가운데 이동/휠 확대)·터치(한 손 이동, 두 손 회전·고도·핀치), ±키 확대, F 맞춤, R 초기화, focusOn 부드러운 이동
import { CONFIG } from '../config.js';

const DRAG_PX = 5;

// 순수 헬퍼: 중심을 바라볼 때 points(중심 기준 좌표)가 모두 화면에 들어오는 배율
export function computeFitZoom(points, offset, fovDeg, aspect, margin = 0.9) {
  const len = Math.hypot(offset.x, offset.y, offset.z);
  const f = { x: -offset.x / len, y: -offset.y / len, z: -offset.z / len };
  const rl = Math.hypot(f.x, f.z) || 1;
  const r = { x: -f.z / rl, y: 0, z: f.x / rl };
  const u = { x: r.y * f.z - r.z * f.y, y: r.z * f.x - r.x * f.z, z: r.x * f.y - r.y * f.x };
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const tan = Math.tan((fovDeg * Math.PI) / 360) * margin;
  let dist = 0;
  for (const p of points) {
    const depth = dot(p, f);
    dist = Math.max(dist, Math.abs(dot(p, r)) / (tan * aspect) - depth, Math.abs(dot(p, u)) / tan - depth);
  }
  return dist / len;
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

// 순수: 카메라 오프셋을 수직축 주위로 dYaw 회전 + 고도 dPitch 변경(0.2~1.4 rad 클램프), 벡터 길이 보존
export function orbitOffset(offset, dYaw, dPitch) {
  const L = Math.hypot(offset.x, offset.y, offset.z) || 1;
  const e0 = Math.asin(Math.max(-1, Math.min(1, offset.y / L)));
  const elev = Math.max(0.2, Math.min(1.4, e0 + dPitch));
  const rh0 = Math.hypot(offset.x, offset.z);
  const c = Math.cos(dYaw), s = Math.sin(dYaw);
  const rx = offset.x * c + offset.z * s;
  const rz = -offset.x * s + offset.z * c;
  const rh1 = L * Math.cos(elev);
  const scale = rh0 > 1e-9 ? rh1 / rh0 : 0;
  return { x: rx * scale, y: L * Math.sin(elev), z: rz * scale };
}

export function createCameraControls(scene, canvas, bounds) {
  const cam = scene.camera;
  const pointers = new Map();
  let dragged = false;
  let pinchDist = 0;
  let pinchAngle = 0;
  let pinchMid = null;
  let area = { w: CONFIG.campaign.mapW, h: CONFIG.campaign.mapH };
  let home = null;
  let curOffset = { ...CONFIG.camera.offset };
  const focus = { active: false, fromX: 0, fromZ: 0, toX: 0, toZ: 0, elapsed: 0, duration: 0.35 };

  function moveTarget(x, z) {
    const t = scene.getTarget();
    x = Math.min(bounds.maxX, Math.max(bounds.minX, x));
    z = Math.min(bounds.maxZ, Math.max(bounds.minZ, z));
    scene.setTarget(x, t.y, z);
  }
  // 화면 이동량(px)만큼 지도가 손을 따라오도록 지면 위에서 이동
  function pan(dxPx, dyPx) {
    focus.active = false;
    const t = scene.getTarget();
    const dist = cam.position.distanceTo(t);
    const k = (2 * dist * Math.tan((cam.fov * Math.PI) / 360)) / (canvas.clientHeight || 1);
    const dx = t.x - cam.position.x, dz = t.z - cam.position.z;
    const l = Math.hypot(dx, dz) || 1;
    const fx = dx / l, fz = dz / l;
    moveTarget(t.x + fz * dxPx * k + fx * dyPx * k * 1.4, t.z - fx * dxPx * k + fz * dyPx * k * 1.4);
  }
  // 타일 (x, y)를 화면 중앙으로 ease-out 이동
  function focusOn(x, y, duration = 0.35) {
    const t = scene.getTarget();
    Object.assign(focus, {
      active: true, fromX: t.x, fromZ: t.z, toX: x * CONFIG.TILE, toZ: y * CONFIG.TILE,
      elapsed: 0, duration: duration > 0 ? duration : 0.35,
    });
  }
  // 타일이 화면 가장자리 밖에 있을 때만 이동 (전체 보기 중에는 움직이지 않는다)
  function ensureVisible(x, y) {
    cam.updateMatrixWorld();
    const wx = x * CONFIG.TILE, wz = y * CONFIG.TILE;
    // 발과 머리 둘 다 화면 안(여유 포함)에 있어야 한다
    const feet = cam.position.clone().set(wx, 0.2, wz).project(cam);
    const head = cam.position.clone().set(wx, 1.6, wz).project(cam);
    if (Math.abs(feet.x) > 0.8 || Math.abs(feet.y) > 0.8 || Math.abs(head.x) > 0.8 || head.y > 0.7) focusOn(x, y);
  }
  // points(월드 좌표)를 center 기준으로 offset 배율에 맞춰 필요한 배율 계산
  function fitZoomFor(points, center, offset) {
    const rel = points.map((p) => ({ x: p.x - center.x, y: p.y || 0, z: p.z - center.z }));
    const aspect = (canvas.clientWidth || window.innerWidth) / (canvas.clientHeight || window.innerHeight);
    return computeFitZoom(rel, offset, cam.fov, aspect);
  }
  // 지도 전체 모서리(높이 0/2) 월드 좌표들과 중심
  function mapPoints(width, height) {
    const x1 = (width - 0.5) * CONFIG.TILE, z1 = (height - 0.5) * CONFIG.TILE, x0 = -0.5 * CONFIG.TILE;
    const points = [];
    for (const x of [x0, x1]) for (const z of [x0, z1]) for (const y of [0, 2]) points.push({ x, y, z });
    return { center: { x: (x0 + x1) / 2, z: (x0 + z1) / 2 }, points };
  }
  // points(월드 좌표) 전체가 보이도록 center를 바라보고 배율을 맞춘다
  function frame(center, points, offset) {
    focus.active = false;
    home = { center, points, offset };
    curOffset = offset;
    scene.setView(offset);
    scene.setTarget(center.x, 0, center.z);
    scene.setZoom(fitZoomFor(points, center, offset));
  }
  function fitToMap(width = area.w, height = area.h) {
    area = { w: width, h: height };
    const { center, points } = mapPoints(width, height);
    frame(center, points, CONFIG.camera.offset);
  }
  // 파티(타일 좌표)를 화면 중앙에 맞춤, home은 전체 맵으로 유지(F키·리사이즈에서 전체 뷰 복원)
  function frameUnits(tiles, closeness = 0.55) {
    focus.active = false;
    if (!tiles || tiles.length === 0) { fitToMap(); return; }
    const whole = mapPoints(area.w, area.h);
    home = { center: whole.center, points: whole.points, offset: curOffset };
    scene.setView(curOffset);
    const cx = tiles.reduce((s, t) => s + t.x, 0) / tiles.length;
    const cz = tiles.reduce((s, t) => s + t.y, 0) / tiles.length;
    const center = { x: cx * CONFIG.TILE, z: cz * CONFIG.TILE };
    const worldTiles = tiles.map((t) => ({ x: t.x * CONFIG.TILE, z: t.y * CONFIG.TILE }));
    scene.setTarget(center.x, 0, center.z);
    scene.setZoom(Math.max(CONFIG.camera.minZoom, fitZoomFor(worldTiles, center, curOffset) * closeness));
  }
  function refit() {
    if (home) frame(home.center, home.points, curOffset);
  }
  // 배율 1로 복원하고 처음 중심으로 이동
  function resetView() {
    focus.active = false;
    scene.setZoom(1);
    curOffset = home ? home.offset : { ...CONFIG.camera.offset };
    scene.setView(curOffset);
    if (home) moveTarget(home.center.x, home.center.z);
  }
  function zoomBy(factor) {
    scene.setZoom(scene.getZoom() * factor);
  }
  // 오프셋을 수직축 주위로 회전(yaw) + 고도(pitch) 변경 후 적용
  function rotateYaw(dYaw, dPitch) {
    curOffset = orbitOffset(curOffset, dYaw, dPitch);
    scene.setView(curOffset);
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomBy(Math.exp(e.deltaY * 0.0015));
  }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => {
    const mode = e.pointerType === 'touch' ? 'pan' : (e.button === 0 ? 'rotate' : 'pan');
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, mode });
    if (pointers.size === 1) dragged = false;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      pinchAngle = Math.atan2(b.y - a.y, b.x - a.x);
      pinchMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      dragged = true;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (pointers.size === 1) {
      if (!dragged && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < DRAG_PX) return;
      dragged = true;
      p.x = e.clientX; p.y = e.clientY;
      if (p.mode === 'pan') pan(dx, dy);
      else rotateYaw(-dx * 0.008, dy * 0.005);
    } else if (pointers.size === 2) {
      p.x = e.clientX; p.y = e.clientY;
      const [a, b] = [...pointers.values()];
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      let deltaAngle = angle - pinchAngle;
      if (deltaAngle > Math.PI) deltaAngle -= 2 * Math.PI;
      else if (deltaAngle < -Math.PI) deltaAngle += 2 * Math.PI;
      rotateYaw(deltaAngle, 0);
      pinchAngle = angle;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (pinchMid) rotateYaw(0, (mid.y - pinchMid.y) * 0.005);
      pinchMid = mid;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0 && d > 0) zoomBy(pinchDist / d);
      pinchDist = d;
    }
  });
  const end = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) { pinchMid = null; pinchDist = 0; pinchAngle = 0; }
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  // 드래그 끝의 click은 타일/노드 선택으로 처리하지 않는다
  canvas.addEventListener('click', (e) => {
    if (dragged) { e.stopImmediatePropagation(); dragged = false; }
  }, true);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const KEYS = {
    arrowup: [0, 40], w: [0, 40], arrowdown: [0, -40], s: [0, -40],
    arrowleft: [40, 0], a: [40, 0], arrowright: [-40, 0], d: [-40, 0],
  };
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (KEYS[key]) pan(...KEYS[key]);
    else if (key === '+' || key === '=') zoomBy(0.9);
    else if (key === '-') zoomBy(1.1);
    else if (key === 'q') rotateYaw(0.2, 0);
    else if (key === 'e') rotateYaw(-0.2, 0);
    else if (key === 'f' || key === 'home') refit();
    else if (key === 'r') resetView();
  });
  window.addEventListener('resize', refit);

  function update(dt) {
    if (!focus.active) return;
    focus.elapsed += dt;
    const t = Math.min(1, focus.elapsed / focus.duration);
    const k = easeOut(t);
    moveTarget(lerp(focus.fromX, focus.toX, k), lerp(focus.fromZ, focus.toZ, k));
    if (t >= 1) focus.active = false;
  }

  return { fitToMap, frame, frameUnits, resetView, focusOn, ensureVisible, update };
}

export default createCameraControls;
