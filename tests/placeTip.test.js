// 터치 정보 창은 손가락을 가리지 않는다
import { describe, it, expect } from 'vitest';
import { tipPosition } from '../src/ui/placeTip.js';

const covers = (p, x, y) => x > p.left - 30 && x < p.left + 180 + 30 && y > p.top - 30 && y < p.top + 90 + 30;

describe('tipPosition (touch)', () => {
  it('stays away from the finger and on screen', () => {
    for (const x of [10, 100, 200, 300, 385]) {
      for (const y of [10, 120, 400, 790]) {
        const p = tipPosition(x, y, 180, 90, 400, 800, true);
        expect(p.left).toBeGreaterThanOrEqual(8);
        expect(p.left + 180).toBeLessThanOrEqual(392);
        expect(p.top).toBeGreaterThanOrEqual(8);
        expect(p.top + 90).toBeLessThanOrEqual(792);
        if (y >= 170) expect(covers(p, x, y)).toBe(false);
      }
    }
  });
});
