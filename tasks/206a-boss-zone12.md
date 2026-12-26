milestone: M26
check: npx vitest run && node tools/balance.mjs
Do NOT write new tests; existing tests must pass (update an existing test only if it hard-codes the old numbers you changed). Grep first and Read only the ranges you need with offset/limit. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Balance numbers come from the headless sim: run `node tools/balance.mjs` to see win rates (writes BALANCE_REPORT.md).

Part 1/7: zone 1-2 bosses are too hard (win 27% / 3% vs normal 100%). Edit ONLY the ogre stats in src/config.js (grep 'ogre', ~line 128) and any zone-1/2 boss scaling in src/core/encounter.js. Lower HP/ATK modestly so a normal party wins about 50-70% on 'zone 1 boss' and 'zone 2 boss' in BALANCE_REPORT.md. Change in small steps (about 15% each) and rerun balance.mjs until in range. Do not touch normal enemy stats.

If nothing needs fixing, make ONE tiny harmless edit: append the line "206a-boss-zone12 verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
