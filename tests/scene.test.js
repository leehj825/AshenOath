// computeViewport 순수 헬퍼 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { computeViewport } from '../src/core/scene.js';

describe('computeViewport', () => {
  it('computes aspect ratio', () => {
    expect(computeViewport(1000, 500, 1)).toEqual({ w: 1000, h: 500, dpr: 1, aspect: 2 });
  });

  it('caps device pixel ratio at 2', () => {
    expect(computeViewport(800, 600, 3).dpr).toBe(2);
    expect(computeViewport(800, 600, 2).dpr).toBe(2);
  });

  it('passes through small dpr', () => {
    expect(computeViewport(800, 600, 1.5).dpr).toBe(1.5);
  });

  it('floors fractional dimensions to positive integers', () => {
    expect(computeViewport(800.9, 600.9, 1)).toEqual({ w: 800, h: 600, dpr: 1, aspect: 800 / 600 });
  });

  it('guards non-positive sizes to a minimum of 1', () => {
    expect(computeViewport(0, 0, 1)).toEqual({ w: 1, h: 1, dpr: 1, aspect: 1 });
  });

  it('aspect is width over height', () => {
    expect(computeViewport(400, 200, 1).aspect).toBe(2);
    expect(computeViewport(200, 400, 1).aspect).toBe(0.5);
  });
});
