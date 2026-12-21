// Tests for src/entities/classes.js
import { describe, it, expect } from 'vitest';
import { CLASSES, getClass } from '../src/entities/classes.js';

describe('CLASSES', () => {
  it('has 20 classes', () => {
    expect(Object.keys(CLASSES)).toHaveLength(20);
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

  it('original player classes and goblins have expected zoc', () => {
    expect(getClass('warrior').zoc).toBe(true);
    expect(getClass('dwarf').zoc).toBe(true);
    expect(getClass('archer').zoc).toBe(false);
    expect(getClass('mage').zoc).toBe(false);
    expect(getClass('cleric').zoc).toBe(false);
    expect(getClass('rogue').zoc).toBe(false);
    expect(getClass('goblin').zoc).toBe(false);
    expect(getClass('goblin_archer').zoc).toBe(false);
    expect(getClass('goblin_shaman').zoc).toBe(false);
  });

  it('ogre, ash_knight, ash_lord have zoc true', () => {
    expect(getClass('ogre').zoc).toBe(true);
    expect(getClass('ash_knight').zoc).toBe(true);
    expect(getClass('ash_lord').zoc).toBe(true);
  });

  it('mage and cleric skills', () => {
    expect(getClass('mage').skills).toEqual(['fireball', 'frostShot', 'inferno']);
    expect(getClass('cleric').skills).toEqual(['heal', 'blessing', 'greatHeal']);
  });

  it('warrior has powerStrike and crushBlow', () => {
    expect(getClass('warrior').skills).toEqual(['powerStrike', 'crushBlow']);
  });

  it('ogre maxHp is 80 and goblin_shaman is enemy', () => {
    expect(getClass('ogre').maxHp).toBe(80);
    expect(getClass('goblin_shaman').team).toBe('enemy');
  });

  it('getClass of unknown id is undefined', () => {
    expect(getClass('nope')).toBeUndefined();
  });
});
