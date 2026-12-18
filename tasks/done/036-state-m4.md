milestone: M4
Edit `src/core/state.js` (short file; read it fully). Add `import { CONFIG } from '../config.js';`. Change `createState(grid, units, opts = {})` so the returned object also has: `torch: CONFIG.torch.max`, `spawns: opts.spawns ?? []`, `reinforced: 0`, `campsLeft: CONFIG.camp.perBattle`, `rng: opts.rng ?? Math.random`. Keep every existing field (grid, units, turn, phase, winner, log, events).
Update `tests/state.test.js`: `createState(createGrid(2,2), [])` has torch 10, spawns [], reinforced 0, campsLeft 2, `typeof rng === 'function'`; passing `{ spawns: [{x:1,y:1}], rng: () => 0.5 }` stores them (`state.rng() === 0.5`).
Done when `npm test` passes.
