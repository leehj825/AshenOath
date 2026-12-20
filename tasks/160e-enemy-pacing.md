milestone: M14
check: grep -q 'motion.longest()' src/core/battleController.js && grep -q 'getDelay' src/core/enemyRunner.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit `src/core/enemyRunner.js` and `src/core/battleController.js` only.
runEnemyPhase gets an optional option `getDelay()` returning extra milliseconds; the delay before the next tick after onStep is `eff + (getDelay?.() ?? 0)`. In battleController pass `getDelay: () => view.motion.longest() * 1000` (halve it when getSettings().fastEnemyPhase). Also block player clicks while `view.motion.longest() > 0.05` at the start of onClick, and in maybeEnd add motion.longest()*1000 to the 1200ms timeout.
