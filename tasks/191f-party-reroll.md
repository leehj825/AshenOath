milestone: M17
check: node tools/accept5.mjs setupParty && node tools/playthrough.mjs --seeds 1
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Verification-only task for the new party flow: run `node tools/playthrough.mjs --seeds 1,2,3` and `node tools/smoke_battle.mjs`. If the playthrough reports problems that come from the party flow (campaign.party, party events, battleSetup with fewer heroes, partyScreen), fix them with the smallest edits in src/. Do NOT change tools/. If everything already passes, make no edits and finish.
