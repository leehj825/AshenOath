milestone: M11
check: ! grep -q 'showActionMenu' src/core/battleController.js && grep -q 'selectUnit(selected)' src/core/battleController.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

Remove the popup command menu from `src/core/battleController.js`. Do not edit other files.
1. Delete the `showMoveMenu` function, its call, and the `actionMenu.js` import and every use of it.
2. After a successful move: call `afterAction()`, then if `!state.winner` call `selectUnit(selected)` so the unit stays selected and its attack targets are highlighted (clicking an enemy in range already attacks).
3. While `skillMode` is set, a click on a tile that is not a skill target cancels the skill: set `skillMode = null` and, if the click was not on another selectable ally, call `selectUnit(selected)` and return.
4. Right click and Esc: if `skillMode` is set, only cancel the skill (`skillMode = null; selectUnit(selected)`); otherwise undo the move as `cancelMove` does now.
