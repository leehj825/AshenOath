milestone: M11
check: node tools/accept.mjs intent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

Create pure `src/core/intent.js`: `export function getIntents(state)` returning `[{ enemyId, targetId }]` for every living enemy that would attack someone next enemy turn (skip the rest).
Use `decideAction(state, unit)` from '../entities/enemyAI.js'; `targetId` is `result.attack.id`. It must not change state: temporarily set `unit.moved = false`, `unit.acted = false` and `state.rng = () => 0.5`, then restore all three.
