import { describe, it, expect } from 'vitest';
import { applyStartEvents, applyEvent, eventsAt } from '../src/core/partyFlow.js';
import { initialParty } from '../src/core/party.js';
import { createCampaign } from '../src/core/campaign.js';
import { setupBattle } from '../src/core/battleSetup.js';
import { makeRng } from '../src/core/rng.js';

const EXPECTED = [
  ['bran', 'kailen', 'seren'],
  ['borin', 'bran', 'kael', 'kailen', 'seren'],
  ['borin', 'kael', 'kailen', 'mira', 'seren'],
  ['borin', 'kailen', 'mira'],
  ['borin', 'kael', 'kailen', 'mira'],
];

describe('권역 첫 전투 파티', () => {
  it('합류·배신이 그 권역 첫 전투부터 반영된다', () => {
    const campaign = createCampaign();
    campaign.party = initialParty();
    campaign.roster = [{ charId: 'kael', jobId: 'rogue', jobLog: ['rogue'] }];
    EXPECTED.forEach((ids, zone) => {
      campaign.zoneIndex = zone;
      campaign.nodeIndex = 0;
      applyStartEvents(campaign, zone);
      const state = setupBattle(campaign, makeRng(1), 1);
      const fielded = state.units.filter((u) => u.team === 'player' && !u.npc).map((u) => u.charId);
      expect(fielded.sort()).toEqual(ids);
      for (const ev of eventsAt(campaign, zone, 'end')) applyEvent(campaign, ev);
    });
  });
});
