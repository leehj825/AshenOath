milestone: M26
check: npx vitest run && node tools/balance.mjs
Do NOT write new tests; existing tests must pass (update an existing test only if it hard-codes the old numbers you changed). Grep first and Read only the ranges you need with offset/limit. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Balance numbers come from the headless sim: run `node tools/balance.mjs` to see win rates (writes BALANCE_REPORT.md).

Part 2/7: zone 3-5 normal fights are 80% / 37% / 33%. Target about 70-85% each. Edit only enemy stats in src/config.js (orc, shield_guard, ash_priest, goblin_shaman etc.; grep the names) or per-zone scaling in src/core/encounter.js / src/core/battleSetup.js. Keep zone 1-2 normal at about 100% and do not touch boss stats. Iterate in small steps with node tools/balance.mjs.

If nothing needs fixing, make ONE tiny harmless edit: append the line "206b-normal-zone35 verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
