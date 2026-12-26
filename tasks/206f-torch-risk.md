milestone: M26
check: npx vitest run && node tools/balance.mjs
Do NOT write new tests; existing tests must pass (update an existing test only if it hard-codes the old numbers you changed). Grep first and Read only the ranges you need with offset/limit. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Balance numbers come from the headless sim: run `node tools/balance.mjs` to see win rates (writes BALANCE_REPORT.md).

Part 6/7: make torch/camp risk matter. src/core/reinforce.js already scales chance with turns (perTurn, startTurn, lowTorchAt, lowTorchBonus in CONFIG.reinforce, src/config.js ~line 65). Tune ONLY those CONFIG values: raise lowTorchBonus and shorten startTurn slightly so a low torch noticeably increases reinforcements, while keeping zone 1-2 normal win rate above 90% in node tools/balance.mjs. tests/torch.test.js and tests/reinforce.test.js must pass.

If nothing needs fixing, make ONE tiny harmless edit: append the line "206f-torch-risk verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
