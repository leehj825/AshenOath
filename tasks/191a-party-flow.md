milestone: M17
check: node tools/accept5.mjs partyFlow
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Create ONLY `src/core/partyFlow.js` (pure; imports CHARACTERS, PARTY_MAX from ../core/party.js path as appropriate). Export:
- `PARTY_EVENTS` (array, this order) each { id, type, charId, at:{zone, when:'start'|'end'}, setFlags?, legacy?, condition? }:
  seren_join join seren zone0 end; borin_join join borin zone1 start setFlags {fusionUnlocked:true}; kael_join join kael zone1 start; bran_death type 'die' bran zone1 end setFlags {oathguard_owner:'kailen'} legacy {skill:'guardStrike', item:'브란의 방패'}; mira_join join mira zone2 start; kael_leave type 'leave' kael zone2 end legacy {skill:'daggerThrow', item:'카엘의 단검'}; seren_betray type 'betray' seren zone3 start setFlags {seren_betrayed:true}; kael_return join kael zone4 start condition 'rogueLine'.
- `eventsAt(campaign, zoneIndex, when)`: returns [] when campaign.party is not an array. Otherwise events matching zone+when, not yet applied (campaign.flags?.applied?.[id]), and whose condition passes ('rogueLine' = campaign.roster?.some(r => r.jobLog?.includes('rogue') || r.jobId === 'rogue')).
- `applyEvent(campaign, ev)`: campaign.flags ??= {}; flags.applied ??= {}; mark applied. join: push {charId, jobId: startJob} if absent and party length < PARTY_MAX. die/leave/betray: remove from campaign.party. Merge setFlags into campaign.flags. If ev.legacy: campaign.legacies ??= []; push {from: charId, ...legacy}.
- `resolveSerenFate(campaign, fate)`: 'slain' -> flags.seren_fate='slain', flags.ashpriest_owner='kailen'; 'spared' -> flags.seren_fate='spared', flags.ashpriest_owner='seren', and push seren {charId:'seren', jobId:'cleric'} to party if absent and room.
Do not touch createCampaign; everything lazily initializes.
