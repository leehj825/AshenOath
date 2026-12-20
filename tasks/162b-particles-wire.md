milestone: M14
check: grep -q 'fx.sparks(' src/core/battleView.js && grep -q 'fx.dust(' src/core/battleView.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. In refresh, using the {damaged, died} result of syncUnits: fx.sparks(unit.x, unit.y) for each damaged unit, delayed until the hit (same timer approach as the shake). For units whose position changed (compare with mesh.userData.prev before syncUnits) call fx.dust on the destination when the hop lands. Clear timers in dispose.
