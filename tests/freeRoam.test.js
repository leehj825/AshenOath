// 자유 이동·자유 전투·레벨 곡선
import { describe, it, expect } from 'vitest';
import { setupBattle } from '../src/core/battleSetup.js';
import { createCampaign, completeNode, partyPosition, isNodeVisitable, skirmishAt, averageLevel } from '../src/core/campaign.js';
import { initialParty } from '../src/core/party.js';
import { grantExp, expToNext } from '../src/core/growth.js';
import { loadCampaign, saveCampaign } from '../src/core/save.js';
import { getZone } from '../src/entities/zones.js';
import { makeRng } from '../src/core/rng.js';
import { CONFIG } from '../src/config.js';

const party = () => {
  const c = createCampaign();
  c.party = initialParty();
  return c;
};

describe('level curve', () => {
  it('needs more experience at higher levels and stops at the cap', () => {
    expect(expToNext(10)).toBeGreaterThan(expToNext(1));
    const u = { level: 1, exp: 0, hp: 1, maxHp: 1, atk: 1, def: 1, mp: 0, maxMp: 0, mag: 0, mov: 4 };
    grantExp(u, 100000);
    expect(u.level).toBe(CONFIG.growth.maxLevel);
  });

  it('gives little experience for foes far below', () => {
    const u = { level: 8, exp: 0, foeLevel: 2, hp: 1, maxHp: 1, atk: 1, def: 1, mp: 0, maxMp: 0, mag: 0, mov: 4 };
    grantExp(u, 40);
    expect(u.exp).toBe(10);
  });
});

describe('free roaming', () => {
  it('visits cleared nodes and the current one only', () => {
    const c = party();
    completeNode(c);
    expect(partyPosition(c)).toBe(0);
    expect(isNodeVisitable(c, 0, 0)).toBe(true);
    expect(isNodeVisitable(c, 0, 1)).toBe(true);
    expect(isNodeVisitable(c, 0, 2)).toBe(false);
  });

  it('keeps skirmish levels inside the zone range', () => {
    expect(skirmishAt(party(), 0, 1)).toEqual({ zoneIndex: 0, level: 1 });
    expect(skirmishAt(party(), 0, 18).level).toBe(CONFIG.campaign.zoneLevels[0][1]);
    expect(skirmishAt(party(), 12, 2).level).toBe(CONFIG.campaign.zoneLevels[4][0]);
  });

  it('builds a skirmish with zone enemies, no boss and no story progress', () => {
    for (let z = 0; z < 5; z++) {
      const c = party();
      const level = CONFIG.campaign.zoneLevels[z][0];
      const s = setupBattle(c, makeRng(z + 1), z + 1, { skirmish: { zoneIndex: z, level } });
      const foes = s.units.filter((u) => u.team === 'enemy');
      expect(foes.length).toBeGreaterThanOrEqual(2);
      expect(foes.every((u) => getZone(z).pool.includes(u.classId))).toBe(true);
      expect(foes.every((u) => u.level === level)).toBe(true);
      expect(s.objective.type).toBe('rout');
      expect(c.cleared).toEqual([]);
    }
  });

  it('starts a newly joined companion at the party average', () => {
    const c = party();
    c.party.push({ charId: 'seren', jobId: 'cleric' });
    c.roster = [{ id: 'kailen', charId: 'kailen', level: 6 }, { id: 'bran', charId: 'bran', level: 4 }];
    const s = setupBattle(c, makeRng(1), 1);
    expect(s.units.find((u) => u.charId === 'seren').level).toBe(5);
    expect(averageLevel(c)).toBe(5);
  });

  it('turns item objects from old endless saves back into ids', () => {
    const store = new Map();
    const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
    const c = party();
    c.inventory = [{ id: 'w_ash_sword' }, 'a_ash_leather'];
    saveCampaign(storage, c);
    expect(loadCampaign(storage).inventory).toEqual(['w_ash_sword', 'a_ash_leather']);
  });
});
