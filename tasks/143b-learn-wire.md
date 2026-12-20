milestone: M12
check: node tools/accept.mjs learnwire
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 10 lines. All UI text is Korean.

Edit ONLY `src/core/turnManager.js`. Import `recordTogether` from './learn.js'. In `endPhase`, inside the branch `if (state.phase === 'player')`, call `recordTogether(state)` before `startPhase(state, 'enemy')`.
