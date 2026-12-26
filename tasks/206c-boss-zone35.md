milestone: M26
check: npx vitest run && node tools/balance.mjs
Do NOT write new tests; existing tests must pass (update an existing test only if it hard-codes the old numbers you changed). Grep first and Read only the ranges you need with offset/limit. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Balance numbers come from the headless sim: run `node tools/balance.mjs` to see win rates (writes BALANCE_REPORT.md).

Part 3/7: zone 3-5 bosses win 0%. Target about 30-50%. Prefer making the bosses beatable through mechanics instead of raw stat cuts: look at src/combat/bossMechanics.js (83 lines) and boss stats in src/config.js (ash_knight, ash_lord, ogre in zone 3). Add telegraphed weak windows (e.g. a boss skipping an action every Nth turn), cap burst damage, or trim HP/ATK by at most 25%. Tune with node tools/balance.mjs until 'zone 3/4/5 boss' are about 30-50%.

If nothing needs fixing, make ONE tiny harmless edit: append the line "206c-boss-zone35 verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
