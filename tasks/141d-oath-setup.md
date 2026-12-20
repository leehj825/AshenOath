milestone: M12
check: node tools/accept.mjs oathsetup
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 10 lines. All UI text is Korean.

Edit ONLY `src/core/battleSetup.js`. Import `applyOath` from '../entities/oaths.js'. In the existing loop over player units, call `applyOath(u)` BEFORE `u.baseAtk = u.atk;`.
