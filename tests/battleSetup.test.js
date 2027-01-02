// battleSetup 전투 초기화 테스트 (M5)

import { describe, it, expect } from 'vitest';
import { makeRng } from '../src/core/rng.js';
import { CONFIG } from '../src/config.js';
import { getTile } from '../src/map/grid.js';
import { getClass } from '../src/entities/classes.js';
import { setupBattle } from '../src/core/battleSetup.js';
import { createCampaign, completeNode, startEndless } from '../src/core/campaign.js';

function finishCampaign(c) {
  for (let i = 0; i < 15; i++) completeNode(c);
}

describe('setupBattle campaign', () => {
  it('new campaign: 6 players at playerStarts, 3 goblin enemies, turn 1, torch 10, spawns 4, zoneIndex 0', () => {
    const s = setupBattle(createCampaign(), makeRng(1), 1);

    const players = s.units.filter((u) => u.team === 'player');
    expect(players).toHaveLength(6);
    expect(players.map((u) => u.id)).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
    expect(players.map((u) => u.classId)).toEqual(
      ['warrior', 'dwarf', 'archer', 'mage', 'cleric', 'rogue']
    );
    players.forEach((u, i) => {
      const [x, y] = CONFIG.campaign.playerStarts[i];
      expect(u.x).toBe(x);
      expect(u.y).toBe(y);
    });

    const enemies = s.units.filter((u) => u.team === 'enemy');
    expect(enemies).toHaveLength(3);
    for (const e of enemies) expect(['goblin', 'goblin_archer', 'ash_wolf']).toContain(e.classId);

    expect(s.phase).toBe('player');
    expect(s.turn).toBe(1);
    expect(s.torch).toBe(10);
    expect(s.spawns).toHaveLength(4);
    expect(s.zoneIndex).toBe(0);
  });
});

describe('setupBattle endless', () => {
  it('after 15 nodes + startEndless: 4 enemies, zoneIndex 0', () => {
    const c = createCampaign();
    finishCampaign(c);
    expect(startEndless(c)).toBe(true);

    const s = setupBattle(c, makeRng(1), 1);
    const enemies = s.units.filter((u) => u.team === 'enemy');
    expect(enemies).toHaveLength(4);
    expect(s.zoneIndex).toBe(0);
  });
});

describe('setupBattle boss & scaling', () => {
  it('boss node (after 2 nodes): ogre with base maxHp 80 times the story scale', () => {
    const c = createCampaign();
    completeNode(c);
    completeNode(c);

    const s = setupBattle(c, makeRng(1), 1);
    const ogre = s.units.find((u) => u.classId === 'ogre');
    expect(ogre).toBeTruthy();
    expect(ogre.maxHp).toBe(Math.round(80 * CONFIG.campaign.storyScale[2]));
  });

  it('zone 4 enemies have maxHp greater than base class maxHp', () => {
    const c = createCampaign();
    for (let i = 0; i < 12; i++) completeNode(c);

    const s = setupBattle(c, makeRng(1), 1);
    expect(s.zoneIndex).toBe(4);
    const enemies = s.units.filter((u) => u.team === 'enemy');
    expect(enemies.length).toBeGreaterThan(0);
    for (const e of enemies) {
      expect(e.maxHp).toBeGreaterThan(getClass(e.classId).maxHp);
    }
  });
});

describe('setupBattle determinism', () => {
  it('same seed + same rng seed gives the same enemy positions', () => {
    const s1 = setupBattle(createCampaign(), makeRng(42), 42);
    const s2 = setupBattle(createCampaign(), makeRng(42), 42);
    const e1 = s1.units.filter((u) => u.team === 'enemy');
    const e2 = s2.units.filter((u) => u.team === 'enemy');
    expect(e1.map((e) => [e.x, e.y])).toEqual(e2.map((e) => [e.x, e.y]));
  });
});

describe('setupBattle placement', () => {
  it('no unit stands on a blocked tile for seeds 1..20', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = setupBattle(createCampaign(), makeRng(seed), seed);
      for (const u of s.units) {
        const t = getTile(s.grid, u.x, u.y);
        expect(t.blocked).toBe(false);
      }
    }
  });
});
