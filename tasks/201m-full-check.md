milestone: M21
check: node tools/playthrough.mjs 1 && node tools/playthrough.mjs 2 && node tools/playthrough.mjs 3 && node tools/smoke_battle.mjs
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Verification-only: run npm test, npm run build, node tools/playthrough.mjs for seeds 1-3 and node tools/smoke_battle.mjs. If anything fails (map size, unit scale, decor, atmosphere, camera, world walk), fix the smallest thing in src/ only.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201m-full-check verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
