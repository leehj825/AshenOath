// 캠페인 파티 유입/이탈/배신 이벤트 흐름 (M17, three/DOM 없음)
import { CHARACTERS } from '../entities/characters.js';
import { PARTY_MAX } from './party.js';
import { ensurePool, addToPool } from './jobPool.js';

export const PARTY_EVENTS = [
  { id: 'seren_join', type: 'join', charId: 'seren', at: { zone: 0, when: 'start' } },
  { id: 'borin_join', type: 'join', charId: 'borin', at: { zone: 1, when: 'start' }, setFlags: { fusionUnlocked: true } },
  { id: 'kael_join', type: 'join', charId: 'kael', at: { zone: 1, when: 'start' } },
  { id: 'bran_death', type: 'die', charId: 'bran', at: { zone: 1, when: 'end' }, setFlags: { oathguard_owner: 'kailen' }, legacy: { skill: 'guardStrike', item: '브란의 방패' } },
  { id: 'mira_join', type: 'join', charId: 'mira', at: { zone: 2, when: 'start' } },
  { id: 'kael_leave', type: 'leave', charId: 'kael', at: { zone: 2, when: 'end' }, legacy: { skill: 'daggerThrow', item: '카엘의 단검' } },
  { id: 'hunter_grant', type: 'grant', jobId: 'archer', at: { zone: 2, when: 'end' } },
  { id: 'seren_betray', type: 'betray', charId: 'seren', at: { zone: 3, when: 'start' }, setFlags: { seren_betrayed: true } },
  { id: 'kael_return', type: 'join', charId: 'kael', at: { zone: 4, when: 'start' }, condition: 'kaelAway' },
];

function conditionPasses(campaign, cond) {
  if (!cond) return true;
  if (cond === 'kaelAway') return isKaelAway(campaign);
  return true;
}

export function isKaelAway(campaign) {
  return !!campaign.flags?.applied?.kael_leave && !campaign.party?.some((m) => m.charId === 'kael');
}

// 외전 "느티말 방어전": 카엘의 편지를 받은 뒤, 보린의 대장간 전투(4장 2번) 전까지
export function villageQuestOpen(campaign) {
  return isKaelAway(campaign) && !campaign.finished && !campaign.endless
    && campaign.zoneIndex === 3 && campaign.nodeIndex === 1;
}

// 카엘이 돌아온다. 마을을 도왔으면 villageSaved.
export function rejoinKael(campaign, villageSaved) {
  applyEvent(campaign, { id: villageSaved ? 'kael_rescue' : 'kael_drain', type: 'join', charId: 'kael' });
  if (villageSaved) campaign.flags.village_saved = true;
}

export function eventsAt(campaign, zoneIndex, when) {
  if (!Array.isArray(campaign.party)) return [];
  return PARTY_EVENTS.filter((e) =>
    e.at.zone === zoneIndex &&
    e.at.when === when &&
    !campaign.flags?.applied?.[e.id] &&
    conditionPasses(campaign, e.condition));
}

export function applyEvent(campaign, ev) {
  campaign.flags ??= {};
  campaign.flags.applied ??= {};
  campaign.flags.applied[ev.id] = true;

  ensurePool(campaign);

  if (ev.type === 'join') {
    const startJob = CHARACTERS[ev.charId].startJob;
    addToPool(campaign, startJob);
    const present = campaign.party.some((m) => m.charId === ev.charId);
    if (!present && campaign.party.length < PARTY_MAX) {
      campaign.party.push({ charId: ev.charId, jobId: startJob });
    }
  } else if (ev.type === 'grant') {
    addToPool(campaign, ev.jobId);
  } else {
    campaign.party = campaign.party.filter((m) => m.charId !== ev.charId);
  }

  if (ev.setFlags) Object.assign(campaign.flags, ev.setFlags);

  if (ev.legacy) {
    campaign.legacies ??= [];
    campaign.legacies.push({ from: ev.charId, ...ev.legacy });
  }
}

// 권역 시작 이벤트(합류·배신)는 전투 배치 전에 적용해야 그 전투부터 반영된다.
// 적용한 이벤트를 돌려주며, 저장은 장면을 보여준 뒤 호출자가 한다.
export function applyStartEvents(campaign, zoneIndex) {
  const evs = eventsAt(campaign, zoneIndex, 'start');
  for (const ev of evs) applyEvent(campaign, ev);
  return evs;
}

export function resolveSerenFate(campaign, fate) {
  campaign.flags ??= {};
  if (fate === 'slain') {
    campaign.flags.seren_fate = 'slain';
    campaign.flags.ashpriest_owner = 'kailen';
    return;
  }
  if (fate === 'spared') {
    campaign.flags.seren_fate = 'spared';
    campaign.flags.ashpriest_owner = 'seren';
    const present = Array.isArray(campaign.party) && campaign.party.some((m) => m.charId === 'seren');
    if (!present && campaign.party.length < PARTY_MAX) {
      campaign.party.push({ charId: 'seren', jobId: 'cleric' });
    }
  }
}

export default { PARTY_EVENTS, eventsAt, applyEvent, resolveSerenFate };
