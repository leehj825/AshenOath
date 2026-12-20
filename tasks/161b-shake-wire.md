milestone: M14
check: grep -q 'createShake(' src/core/battleView.js && grep -q '\.trigger(' src/core/battleView.js && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. Create the shake with `scene.camera` (src/core/shake.js). syncUnits already returns {damaged, died}: when a unit died trigger(1.2); else when a damaged amount >= maxHp * CONFIG.shake.threshold trigger(1); else if anything was damaged trigger(0.4). Delay the trigger by the same wait as the hit (use a setTimeout of motion.longest()*1000 - 300, min 0; clear timers in dispose). Call shake.update(dt) in update.
