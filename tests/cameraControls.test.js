// cameraControls.js 순수 보간 헬퍼 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { easeOut, lerp } from '../src/core/cameraControls.js';

describe('lerp', () => {
  it('t=0 returns start, t=1 returns end', () => {
    expect(lerp(0, 10, 0)).toBe(0);
    expect(lerp(0, 10, 1)).toBe(10);
  });

  it('midpoint t=0.5', () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
    expect(lerp(4, 6, 0.25)).toBe(4.5);
  });

  it('monotonic non-decreasing when a<b', () => {
    let prev = -Infinity;
    for (let t = 0; t <= 1; t += 0.1) {
      const v = lerp(0, 10, t);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
});

describe('easeOut', () => {
  it('t=0 -> 0 (start), t=1 -> 1 (end)', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
  });

  it('clamps out-of-range input', () => {
    expect(easeOut(-0.5)).toBe(0);
    expect(easeOut(1.5)).toBe(1);
  });

  it('monotonic non-decreasing on [0,1]', () => {
    let prev = -Infinity;
    for (let t = 0; t <= 1; t += 0.05) {
      const v = easeOut(t);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
});
