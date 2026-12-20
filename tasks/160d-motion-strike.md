milestone: M14
check: grep -q 'view.strike(' src/core/battleController.js && grep -q 'strike' src/core/battleView.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit `src/core/battleView.js` and `src/core/battleController.js` only.
In battleView add `strike(attackerId, tx, ty)`: motion.lunge(attackerMesh, worldPosOfTile(tx,ty)) and return it in the view object. It must be called BEFORE view.refresh for that action so the target's knock (which waits for longest()) starts after the lunge.
In battleController call view.strike: on the player's basic attack, on a player skill that does immediate damage (not chanting), and in runEnemies onStep when info.attack exists (info.attack is the target unit; call strike before view.refresh; the attacker is `u`).
