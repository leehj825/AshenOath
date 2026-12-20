milestone: M14
check: node tools/accept_win.mjs result
Do NOT write new tests; existing tests must pass. Do not plan at length: edit right away.

Edit ONLY `src/core/objectives.js` (small file, read it once). Keep checkObjective unchanged.
Add `import { getZone } from '../entities/zones.js';` and export a new function `battleResult(state)` that returns 'player', 'enemy' or null:
1. No alive player unit -> 'enemy'.
2. No alive enemy unit -> 'player' (for every objective type, also when state.objective is missing).
3. objective 'survive': state.turn >= objective.turns -> 'player'.
4. objective 'commander': commanders = units with team 'enemy' and (u.commander, or u.classId === getZone(state.zoneIndex).boss). If commanders is not empty and none of them is alive -> 'player'.
5. objective 'escort': only if checkObjective(state.objective, state) === 'win' -> 'player', if 'lose' -> 'enemy'.
6. Otherwise null.
