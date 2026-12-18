// Tests for src/entities/skills.js
import { describe, it, expect } from 'vitest';
import { SKILLS, getSkill } from '../src/entities/skills.js';

describe('SKILLS', () => {
  it('has fireball and heal', () => {
    expect(getSkill('fireball')).toBeDefined();
    expect(getSkill('heal')).toBeDefined();
  });

  it('fireball.chant is true and heal.chant is false', () => {
    expect(getSkill('fireball').chant).toBe(true);
    expect(getSkill('heal').chant).toBe(false);
  });

  it('every skill has rangeMin <= rangeMax', () => {
    for (const s of Object.values(SKILLS)) {
      expect(s.rangeMin).toBeLessThanOrEqual(s.rangeMax);
    }
  });

  it('getSkill of unknown id is undefined', () => {
    expect(getSkill('nope')).toBeUndefined();
  });
});
