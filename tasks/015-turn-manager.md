milestone: M2
Overwrite `src/core/turnManager.js` (pure). Imports: `aliveUnits` from './state.js'.
Phase-based turns (see GAME_DATA.md section 4: player phase, then enemy phase, repeat).
Exports:
- `checkWinner(state)` -> `'player'` if no alive enemy units, `'enemy'` if no alive player units, else `null`. Also set `state.winner` to the result (only when non-null) and return it.
- `startPhase(state, team)` -> sets `state.phase = team`; resets `acted = false` and `moved = false` for all alive units of that team.
- `isPhaseOver(state)` -> true when every alive unit of `state.phase` has `acted === true`.
- `endPhase(state)` -> if `checkWinner(state)` is non-null return. Otherwise: if phase was 'player' call `startPhase(state, 'enemy')`; else `state.turn += 1` and `startPhase(state, 'player')`.
Create `tests/turnManager.test.js` with `createGrid(4,4)`, `createState`, `createUnit`: checkWinner null with both teams alive; 'player' when the only enemy has alive=false and state.winner is set; 'enemy' when player units are dead; startPhase('enemy') resets enemy `acted`; isPhaseOver false then true after setting acted on all player units; endPhase from player -> phase 'enemy' and turn still 1; endPhase from enemy -> phase 'player' and turn 2; endPhase does nothing when a winner exists.
Done when `npm test` passes.
