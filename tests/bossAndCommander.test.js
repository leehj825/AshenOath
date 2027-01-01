import { describe, it, expect } from 'vitest';
import { setupBattle } from '../src/core/battleSetup.js';
import { createCampaign } from '../src/core/campaign.js';
import { initialParty } from '../src/core/party.js';
import { battleResult } from '../src/core/objectives.js';
import { createUnitMesh } from '../src/entities/unitMesh.js';
import { makeRng } from '../src/core/rng.js';

const battle = (zoneIndex, nodeIndex, seed) => {
  const c = createCampaign();
  c.party = initialParty();
  Object.assign(c, { zoneIndex, nodeIndex });
  return setupBattle(c, makeRng(seed), seed);
};

describe('지휘관 목표와 보스 이름', () => {
  it('3장 두 번째 전투는 지휘관만 쓰러뜨리면 이긴다', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = battle(2, 1, seed);
      const leaders = s.units.filter((u) => u.commander);
      expect(leaders).toHaveLength(1);
      expect(s.objective.type).toBe('commander');
      expect(battleResult(s)).toBe(null);
      leaders[0].alive = false;
      expect(s.units.some((u) => u.team === 'enemy' && u.alive)).toBe(true);
      expect(battleResult(s)).toBe('player');
    }
  });

  it('1~3장 보스는 이야기 속 이름으로 나온다', () => {
    ['도만', '마사', '그렌'].forEach((name, zone) => {
      expect(battle(zone, 2, 1).units.find((u) => u.classId === 'ogre').name).toBe(name);
    });
  });

  it('지휘관 머리 위에 표식이 붙는다', () => {
    const s = battle(2, 1, 1);
    const marked = s.units.filter((u) => createUnitMesh(u).getObjectByName('commanderMark'));
    expect(marked.map((u) => u.id)).toEqual(s.units.filter((u) => u.commander).map((u) => u.id));
  });
});
