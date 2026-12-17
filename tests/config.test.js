// Tests for src/config.js
import { describe, it, expect } from 'vitest';
import { CONFIG } from '../src/config.js';

describe('CONFIG', () => {
  it('is frozen', () => {
    expect(Object.isFrozen(CONFIG)).toBe(true);
  });

  it('TILE is 1', () => {
    expect(CONFIG.TILE).toBe(1);
  });

  it('ashfield fogDensity is a number', () => {
    expect(typeof CONFIG.zones.ashfield.fogDensity).toBe('number');
  });
});
