// Encounter builder tests (M5, GAME_DATA §4 기준)

import { describe, it, expect } from 'vitest';
import { makeRng } from '../src/core/rng.js';
import { CONFIG } from '../src/config.js';
import { buildEncounter, buildEndlessEncounter } from '../src/core/encounter.js';

function inArea(x, y) {
  const a = CONFIG.campaign.enemyArea;
  return x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1;
}

function noDupTiles(enemies) {
  const seen = new Set();
  for (const e of enemies) {
    const k = e.x + ',' + e.y;
    expect(seen.has(k)).toBe(false);
    seen.add(k);
  }
}

describe('buildEncounter battle', () => {
  it('zone 0 node 0 -> 3 enemies, pool classIds, scale 1', () => {
    const r = buildEncounter({ zoneIndex: 0, nodeIndex: 0, nodeType: 'battle' }, makeRng(1));
    expect(r.enemies).toHaveLength(3);
    for (const e of r.enemies) {
      expect(['goblin', 'goblin_archer', 'ash_wolf']).toContain(e.classId);
    }
    expect(r.scale).toBe(1);
    noDupTiles(r.enemies);
    for (const e of r.enemies) expect(inArea(e.x, e.y)).toBe(true);
  });

  it('zone 4 node 1 -> 6 enemies, scale 1.32', () => {
    const r = buildEncounter({ zoneIndex: 4, nodeIndex: 1, nodeType: 'battle' }, makeRng(1));
    expect(r.enemies).toHaveLength(6);
    expect(r.scale).toBeCloseTo(1.32);
    noDupTiles(r.enemies);
    for (const e of r.enemies) expect(inArea(e.x, e.y)).toBe(true);
  });
});

describe('buildEncounter boss', () => {
  it('zone 0 boss -> ogre first + 2 = 3 enemies', () => {
    const r = buildEncounter({ zoneIndex: 0, nodeIndex: 2, nodeType: 'boss' }, makeRng(1));
    expect(r.enemies).toHaveLength(3);
    expect(r.enemies[0].classId).toBe('ogre');
    noDupTiles(r.enemies);
  });

  it('zone 4 boss -> ash_lord first + 4 = 5 enemies', () => {
    const r = buildEncounter({ zoneIndex: 4, nodeIndex: 2, nodeType: 'boss' }, makeRng(1));
    expect(r.enemies).toHaveLength(5);
    expect(r.enemies[0].classId).toBe('ash_lord');
    noDupTiles(r.enemies);
  });
});

describe('buildEncounter ids & determinism', () => {
  it('ids are e0,e1,... in order', () => {
    const r = buildEncounter({ zoneIndex: 0, nodeIndex: 0, nodeType: 'battle' }, makeRng(7));
    r.enemies.forEach((e, i) => expect(e.id).toBe('e' + i));
  });

  it('same seed gives identical results', () => {
    const a = buildEncounter({ zoneIndex: 2, nodeIndex: 1, nodeType: 'battle' }, makeRng(42));
    const b = buildEncounter({ zoneIndex: 2, nodeIndex: 1, nodeType: 'battle' }, makeRng(42));
    expect(a).toEqual(b);
  });
});

describe('buildEndlessEncounter', () => {
  it('depth 0 -> 4 enemies, scale 1', () => {
    const r = buildEndlessEncounter(0, makeRng(1));
    expect(r.enemies).toHaveLength(4);
    expect(r.scale).toBe(1);
    noDupTiles(r.enemies);
  });

  it('depth 4 -> boss encounter, ash_lord first, count 6', () => {
    const r = buildEndlessEncounter(4, makeRng(1));
    expect(r.enemies).toHaveLength(6);
    expect(r.enemies[0].classId).toBe('ash_lord');
    noDupTiles(r.enemies);
  });

  it('depth 20 -> 10 enemies, not boss, scale 1.795', () => {
    const r = buildEndlessEncounter(20, makeRng(1));
    expect(r.enemies).toHaveLength(10);
    expect(r.enemies[0].classId).not.toBe('ash_lord');
    expect(r.scale).toBeCloseTo(1.795, 3);
    noDupTiles(r.enemies);
  });
});
