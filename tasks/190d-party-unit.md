milestone: M17
check: node tools/accept5.mjs partyUnit
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Create ONLY `src/core/party.js`. Imports: createUnit from ./state.js, CHARACTERS from ../entities/characters.js, JOBS from ../entities/jobs.js, applyTrait from ../entities/traits.js.
- `export const PARTY_MAX = 5`.
- `createPartyUnit(entry, x, y)`: entry = { charId, jobId? } (jobId defaults to CHARACTERS[charId].startJob). Build with createUnit(charId, JOBS[jobId].classId, x, y, CHARACTERS[charId].name). Then set: charId, jobId, jobLog = [], owned = [jobId], lost = [], fusions = 0, appearance = CHARACTERS[charId].appearance; apply JOBS[jobId].delta to the unit's numeric stats (maxHp/maxMp also raise hp/mp) and add JOBS[jobId].skill to unit.skills if set; then applyTrait(unit). Return the unit.
- `initialParty()` returns a fresh array [{charId:'kailen', jobId:'warrior'}, {charId:'bran', jobId:'warrior'}].
