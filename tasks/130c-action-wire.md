milestone: M11
check: grep -q "action === 'attack'" src/core/battleController.js && grep -q "action === 'cancel'" src/core/battleController.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

In `src/core/battleController.js`, inside the `view.hud.onAction` handler, add two branches.
- `action === 'attack'`: if a unit is selected, set `skillMode = null` and `view.hi.show(getAttackTargets(state, selected), 'attack')`.
- `action === 'cancel'`: call `cancelMove()`.
