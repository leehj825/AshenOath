milestone: M18
check: node tools/playthrough.mjs 1 && node tools/playthrough.mjs 2 && node tools/accept6.mjs abilities
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md section "직업 성장 (FFT식)".

Verification-only task: run the full node tools/playthrough.mjs for seeds 1-3 and node tools/smoke_battle.mjs, plus npm test and npm run build. If anything fails because of the 198 job-growth work (sub skills in enemy-vs-player AI, roster restore, party screen), fix the smallest thing in src/ only. If everything already passes, make ONE tiny harmless edit: add the line "M18 job growth verified" to DEV_STATUS.md so the task counts as changed.
