// Tests for src/entities/classes.js
import { describe, it, expect } from 'vitest';
import { CLASSES, getClass } from '../src/entities/classes.js';

describe('CLASSES', () => {
  it('has 9 classes', () => {
    expect(Object.keys(CLASSES)).toHaveLength(9);
  });

  it('dwarf def is 10', () => {
    expect(getClass('dwarf').def).toBe(10);
  });

  it('every class has rangeMin <= rangeMax', () => {
    for (const c of Object.values(CLASSES)) {
      expect(c.rangeMin).toBeLessThanOrEqual(c.rangeMax);
    }
  });

  it('archer range is 2-4', () => {
    expect(getClass('archer').rangeMin).toBe(2);
    expect(getClass('archer').rangeMax).toBe(4);
  });

  it('warrior, dwarf, orc have zoc true and others false', () => {
    expect(getClass('warrior').zoc).toBe(true);
    expect(getClass('dwarf').zoc).toBe(true);
    expect(getClass('orc').zoc).toBe(true);
    expect(getClass('archer').zoc).toBe(false);
    expect(getClass('mage').zoc).toBe(false);
    expect(getClass('cleric').zoc).toBe(false);
    expect(getClass('rogue').zoc).toBe(false);
    expect(getClass('goblin').zoc).toBe(false);
    expect(getClass('goblin_archer').zoc).toBe(false);
  });

  it('getClass of unknown id is undefined', () => {
    expect(getClass('nope')).toBeUndefined();
  });
});
