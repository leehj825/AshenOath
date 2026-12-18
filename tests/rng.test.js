// RNG 단위 테스트 (rng.js)
import { describe, it, expect } from 'vitest';
import { makeRng, randInt, pick, shuffle } from '../src/core/rng.js';

describe('makeRng', () => {
  it('same seed gives the same first 5 numbers', () => {
    const a = makeRng(123);
    const b = makeRng(123);
    const fa = [a(), a(), a(), a(), a()];
    const fb = [b(), b(), b(), b(), b()];
    expect(fa).toEqual(fb);
  });

  it('different seeds differ', () => {
    const a = makeRng(1);
    const b = makeRng(2);
    expect([a(), a()]).not.toEqual([b(), b()]);
  });

  it('1000 values are all in [0,1)', () => {
    const rng = makeRng(77);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('randInt', () => {
  it('range [2,4] over 200 calls only 2,3,4 and hits all three', () => {
    const rng = makeRng(5);
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      const v = randInt(rng, 2, 4);
      expect(v).toBeGreaterThanOrEqual(2);
      expect(v).toBeLessThanOrEqual(4);
      expect(Number.isInteger(v)).toBe(true);
      seen.add(v);
    }
    expect(seen.has(2)).toBe(true);
    expect(seen.has(3)).toBe(true);
    expect(seen.has(4)).toBe(true);
  });
});

describe('pick', () => {
  it('empty array is undefined', () => {
    expect(pick(makeRng(1), [])).toBeUndefined();
  });

  it('returns a member of the array', () => {
    const rng = makeRng(3);
    const arr = [10, 20, 30];
    for (let i = 0; i < 50; i++) {
      expect(arr).toContain(pick(rng, arr));
    }
  });
});

describe('shuffle', () => {
  it('keeps the same elements and does not change the input', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const original = input.slice();
    const out = shuffle(makeRng(9), input);
    expect(out).not.toBe(input);
    expect(input).toEqual(original);
    expect(out.slice().sort((a, b) => a - b)).toEqual(original.slice().sort((a, b) => a - b));
  });

  it('same seed gives the same shuffle', () => {
    const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const a = shuffle(makeRng(42), arr);
    const b = shuffle(makeRng(42), arr);
    expect(a).toEqual(b);
  });
});
