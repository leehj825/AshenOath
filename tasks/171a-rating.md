milestone: M14
check: node tools/accept3.mjs rating
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY `src/core/rating.js`: `rateBattle(state)` → {noLoss, fast, bonusExp}. noLoss = every player unit alive; fast = state.turn <= 8; bonusExp = (noLoss ? 20 : 0) + (fast ? 20 : 0).
