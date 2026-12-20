milestone: M14
check: grep -q 'fx.projectile(' src/core/battleView.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. In `strike(attackerId, tx, ty)`: if the Manhattan distance from attacker to target tile is 2 or more, do fx.projectile(...) (color by classId: archer 0xd8c090, mage 0xff7a30, cleric 0xfff0a0, others 0xffffff) instead of lunge; otherwise keep the lunge and call fx.slash(ax, ay, tx, ty) at mid-lunge (setTimeout 150ms, cleared in dispose).
