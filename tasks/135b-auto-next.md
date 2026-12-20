milestone: M11
check: grep -q 'selectNext' src/core/battleController.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

In `src/core/battleController.js` add `function selectNext()`: if `!state.winner && state.phase === 'player'`, pick the first `aliveUnits(state, 'player')` with `!acted` and call `selectUnit` on it. Call it after an attack, a skill, or 대기 finishes (after `afterAction()`), and do not call it after a move or during dialogue or the enemy phase.
