// 터치 제스처: 한 손 회전, 두 손 이동·핀치
import { describe, it, expect, vi } from 'vitest';
import { createCameraControls } from '../src/core/cameraControls.js';

function setup() {
  const on = {};
  const listen = (type, fn) => { on[type] = fn; };
  vi.stubGlobal('window', { addEventListener: listen, innerWidth: 400, innerHeight: 800 });
  const target = { x: 0, y: 0, z: 0 };
  const scene = {
    camera: { fov: 40, position: { x: 0, z: 11, distanceTo: () => 17 } },
    getTarget: () => target,
    setTarget: vi.fn(),
    setView: vi.fn(),
    getZoom: () => 1,
    setZoom: vi.fn(),
  };
  const canvas = { style: {}, clientWidth: 400, clientHeight: 800, addEventListener: listen };
  createCameraControls(scene, canvas, { minX: -50, maxX: 50, minZ: -50, maxZ: 50 });
  const touch = (type, id, x, y) => on[type]({ pointerId: id, pointerType: 'touch', clientX: x, clientY: y, button: 0 });
  return { scene, touch };
}

describe('touch gestures', () => {
  it('one finger rotates and does not pan', () => {
    const { scene, touch } = setup();
    touch('pointerdown', 1, 100, 100);
    touch('pointermove', 1, 160, 100);
    expect(scene.setView).toHaveBeenCalled();
    expect(scene.setTarget).not.toHaveBeenCalled();
  });

  it('two fingers pan and zoom without rotating', () => {
    const { scene, touch } = setup();
    touch('pointerdown', 1, 100, 100);
    touch('pointerdown', 2, 200, 100);
    touch('pointermove', 1, 90, 140);
    touch('pointermove', 2, 230, 140);
    expect(scene.setTarget).toHaveBeenCalled();
    expect(scene.setZoom).toHaveBeenCalled();
    expect(scene.setView).not.toHaveBeenCalled();
  });

  it('lifting one of two fingers does not start rotating', () => {
    const { scene, touch } = setup();
    touch('pointerdown', 1, 100, 100);
    touch('pointerdown', 2, 200, 100);
    touch('pointerup', 2, 200, 100);
    touch('pointermove', 1, 180, 180);
    expect(scene.setView).not.toHaveBeenCalled();
    touch('pointerup', 1, 180, 180);
    touch('pointerdown', 3, 100, 100);
    touch('pointermove', 3, 160, 100);
    expect(scene.setView).toHaveBeenCalled();
  });
});
