milestone: M12
check: node tools/accept.mjs scarsetup && grep -q 'awardScars(state)' src/core/battleController.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 15 lines. All UI text is Korean.

Edit `src/core/battleSetup.js` and `src/core/battleController.js` only.
battleSetup.js: import `applyScars` from '../entities/scars.js' and call `applyScars(u)` right after `applyOath(u)` (before `u.baseAtk = u.atk;`).
battleController.js: import `awardScars` from '../entities/scars.js'. In `maybeEnd()`, inside the `if` block (runs once), before the setTimeout: `if (state.winner === 'player') awardScars(state);`
