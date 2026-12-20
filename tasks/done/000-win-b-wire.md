milestone: M14
check: node tools/accept_win.mjs wire
Do NOT write new tests; existing tests must pass. Do not plan at length: edit right away.

Bug: the game freezes when a battle is won, because `view.render()` does not exist.
Edit ONLY `src/core/battleController.js`:
1. Replace the checkObjective import with `import { battleResult } from './objectives.js';` and drop `checkWinner` from the turnManager import if unused.
2. Make maybeEnd() start with: `state.winner = battleResult(state);` (keep the rest of maybeEnd as it is).
3. In afterAction(), replace the first lines (the `state.winner = ...` line and the `if (state.winner) { view.render(); }` block) with: `state.winner = battleResult(state);`
   Then keep `view.refresh(null);`, and only end the phase when there is no winner: `if (!state.winner && state.phase === 'player' && isPhaseOver(state)) {`
