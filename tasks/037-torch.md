milestone: M4
Create `src/core/torch.js` (pure). Imports: `CONFIG` from '../config.js'; `tileKey, inBounds, manhattan` from '../map/grid.js'. Formula from GAME_DATA.md section 4 "횃불 & 야영" (read only lines 62-68 using offset/limit; do not read the entire file).
Export:
- `sightRadius(state)` -> `CONFIG.torch.sightMin + Math.ceil(state.torch * CONFIG.torch.sightPerTorch)`.
- `visibleSet(state)` -> `Set` of `tileKey(x,y)` strings: every in-bounds tile within manhattan distance `sightRadius(state)` of at least one alive player-team unit.
- `isVisible(state, x, y)` -> boolean using `visibleSet` (compute the set each call; fine).
- `drainTorch(state)` -> `state.torch = Math.max(0, state.torch - 1)`; returns the new value.
- `refillTorch(state, amount)` -> `state.torch = Math.min(CONFIG.torch.max, state.torch + amount)`; returns the new value.
Create `tests/torch.test.js` (`createGrid(12,12)`, `createState`, `createUnit`): torch 10 -> radius 9; torch 0 -> 3; torch 5 -> 6; a player unit at (0,0) with torch 0: (3,0) visible, (4,0) not visible, (2,1) visible; a second player unit extends the set; dead player units give no sight; enemy units give no sight; drainTorch never goes below 0 (call 12 times from 10); refillTorch caps at 10.
Done when `npm test` passes.
