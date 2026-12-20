milestone: M13
check: node tools/accept2.mjs memorysave
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/roster.js`. `collectRoster` also copies `burned`. `applyRoster`: if entry.burned, set unit.burned = entry.burned and subtract 3 * burned from unit.maxHp, BEFORE the line `unit.hp = unit.maxHp`. Do not copy burnUsed.
