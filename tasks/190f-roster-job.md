milestone: M17
check: node tools/accept5.mjs rosterJob
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/core/roster.js` (56 lines; read it whole). collectRoster entries additionally keep charId, jobId, jobLog, owned, lost, fusions (copy arrays). applyRoster: BEFORE the level/exp loop, if entry.jobId && entry.jobId !== unit.jobId, call setJobDirect(unit, entry.jobId) (import from ./jobs.js); then copy jobLog/owned/lost/fusions arrays and numbers onto the unit when present. Keep every existing behavior (the old `branch` promote path must still work for old saves without jobId). Entries for units without these fields must still work.
