// 동료 외전과 하이른의 회상
import { describe, it, expect } from 'vitest';
import { setupBattle } from '../src/core/battleSetup.js';
import { createCampaign } from '../src/core/campaign.js';
import { initialParty } from '../src/core/party.js';
import { applyStartEvents, applyEvent, eventsAt } from '../src/core/partyFlow.js';
import { SIDE_QUESTS, openQuests } from '../src/story/sideQuests.js';
import { HAIRN_MEMORIES } from '../src/story/memories.js';
import { visibleLines } from '../src/story/conditions.js';
import { PARTY_STORY } from '../src/entities/partyStory.js';
import { getItem } from '../src/entities/items.js';
import { makeRng } from '../src/core/rng.js';

function at(zone) {
  const c = createCampaign();
  c.party = initialParty();
  for (let z = 0; z <= zone; z++) {
    applyStartEvents(c, z);
    if (z < zone) for (const ev of eventsAt(c, z, 'end')) applyEvent(c, ev);
  }
  c.zoneIndex = zone;
  return c;
}
const ids = (c) => openQuests(c).map((q) => q.id);

describe('side quests', () => {
  it('opens each quest in its chapter', () => {
    expect(ids(at(1))).toEqual([]);
    expect(ids(at(2))).toEqual(['noah']);
    expect(ids(at(3))).toEqual(['mira']);
    expect(ids(at(4))).toEqual(['mira', 'borin']);
    const c = at(4);
    c.flags.quests = { mira: true, borin: true };
    expect(ids(c)).toEqual([]);
    expect(ids({ ...at(4), endless: true })).toEqual([]);
  });

  it('builds every quest battle with its objective and a real reward', () => {
    for (const quest of SIDE_QUESTS) {
      const zone = { village: 3, noah: 2, mira: 3, borin: 4 }[quest.id];
      const s = setupBattle({ ...at(zone), nodeIndex: 1 }, makeRng(3), 3, { quest: quest.id });
      expect(s.quest).toBe(quest.id);
      expect(s.objective.type).toBe(quest.objective.type);
      expect(s.units.filter((u) => u.team === 'enemy').length).toBeGreaterThanOrEqual(3);
      if (quest.objective.type === 'commander') expect(s.units.some((u) => u.commander)).toBe(true);
      if (quest.reward) expect(getItem(quest.reward)).toBeTruthy();
      expect(quest.intro.length).toBeGreaterThan(0);
    }
  });

  it('adds the wooden horse to Seren\'s fate only after her quest', () => {
    const c = at(3);
    const plain = visibleLines(PARTY_STORY.seren_spared, c).length;
    c.flags.quests = { noah: true };
    expect(visibleLines(PARTY_STORY.seren_spared, c).length).toBe(plain + 3);
  });

  it('has one memory for each boss before the king', () => {
    expect(HAIRN_MEMORIES).toHaveLength(4);
  });
});
