// 카엘의 귀환: 느티말 방어전, 대장간 전투 중 합류
import { describe, it, expect } from 'vitest';
import { setupBattle } from '../src/core/battleSetup.js';
import { createCampaign } from '../src/core/campaign.js';
import { initialParty } from '../src/core/party.js';
import { applyStartEvents, applyEvent, eventsAt, isKaelAway, villageQuestOpen, rejoinKael } from '../src/core/partyFlow.js';
import { endPhase } from '../src/core/turnManager.js';
import { visibleLines } from '../src/story/conditions.js';
import { ZONE4 } from '../src/story/zone4.js';
import { makeRng } from '../src/core/rng.js';

function chapter4(nodeIndex = 1) {
  const c = createCampaign();
  c.party = initialParty();
  for (let z = 0; z <= 3; z++) {
    applyStartEvents(c, z);
    if (z < 3) for (const ev of eventsAt(c, z, 'end')) applyEvent(c, ev);
  }
  Object.assign(c, { zoneIndex: 3, nodeIndex });
  return c;
}
const hasKael = (s) => s.units.some((u) => u.charId === 'kael');

describe('kael return', () => {
  it('shows the letter and opens the village quest while Kael is away', () => {
    const c = chapter4();
    expect(isKaelAway(c)).toBe(true);
    expect(villageQuestOpen(c)).toBe(true);
    expect(villageQuestOpen(chapter4(0))).toBe(false);
    expect(visibleLines(ZONE4.postBattle[0], c).some((l) => l.text.includes('카엘.'))).toBe(true);
  });

  it('lets Kael fight in the village defence', () => {
    const s = setupBattle(chapter4(), makeRng(1), 1, { quest: 'village' });
    expect(hasKael(s)).toBe(true);
    expect(s.objective).toMatchObject({ type: 'survive', turns: 7 });
  });

  it('brings Kael into the forge battle on turn 3 without the quest', () => {
    const s = setupBattle(chapter4(), makeRng(1), 1);
    expect(hasKael(s)).toBe(false);
    for (let i = 0; i < 6 && s.turn < 3; i++) endPhase(s);
    expect(s.turn).toBe(3);
    expect(hasKael(s)).toBe(true);
    expect(s.arrived).toBe('kael');
  });

  it('keeps Kael after he rejoins, and does not replay his chapter 5 return', () => {
    const c = chapter4();
    rejoinKael(c, true);
    expect(isKaelAway(c)).toBe(false);
    expect(villageQuestOpen(c)).toBe(false);
    expect(c.flags.village_saved).toBe(true);
    expect(eventsAt(c, 4, 'start').some((e) => e.id === 'kael_return')).toBe(false);
    expect(hasKael(setupBattle(c, makeRng(1), 1))).toBe(true);
  });

  it('still returns in chapter 5 for saves that passed chapter 4 without him', () => {
    expect(eventsAt(chapter4(), 4, 'start').some((e) => e.id === 'kael_return')).toBe(true);
  });
});
