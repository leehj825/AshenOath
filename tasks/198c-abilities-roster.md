milestone: M18
check: node tools/accept6.mjs abilitiesRoster && node tools/accept5.mjs fusionRoster
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md section "직업 성장 (FFT식)".

Edit ONLY `src/core/roster.js` (collectRoster/applyRoster, ~70 lines). Persist unit.jp (object), unit.mastered, unit.subSkills in collectRoster (copy them) and restore in applyRoster AFTER the jobId restore: set unit.jp/mastered/subSkills from the entry when present, then call setJobDirect(unit, unit.jobId) once so unit.skills includes the sub skills. Entries from old saves without these fields must not crash and must leave defaults. Also check src/core/save.js round-trips the roster unchanged (it likely already does).
