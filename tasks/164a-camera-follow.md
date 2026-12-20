milestone: M14
check: grep -q 'onFocus' src/core/battleController.js && grep -q 'onFocus' src/main.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit `src/core/battleController.js` and `src/main.js` only.
createBattle accepts optional `onFocus(x, y)`. In runEnemies onStep call onFocus?.(u.x, u.y). In main.js pass `onFocus: (x, y) => camCtl.ensureVisible(x, y)` where createBattle is called.
