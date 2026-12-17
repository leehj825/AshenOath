milestone: M2
Overwrite `src/core/state.js` (pure). Imports: `getClass` from '../entities/classes.js'.
Exports:
- `createUnit(id, classId, x, y, name)` -> unit object `{ id, name: name ?? class name, classId, team, x, y, hp: maxHp, maxHp, mp: maxMp, maxMp, atk, def, mag, res, mov, jump, rangeMin, rangeMax, zoc, acted: false, moved: false, chant: null, alive: true }` (values from the class; team from the class). Throws `new Error('unknown class ' + classId)` for unknown ids.
- `createState(grid, units)` -> `{ grid, units, turn: 1, phase: 'player', winner: null, log: [] }`.
- `unitAt(state, x, y)` -> the alive unit at x,y or `null`.
- `aliveUnits(state, team)` -> array of alive units of that team (all teams if `team` is undefined).
Create `tests/state.test.js`: createUnit('a','warrior',1,2) has hp 40, team 'player', zoc true, alive true, chant null; createUnit('g','goblin',0,0,'Gob').name === 'Gob'; unknown class throws; unitAt finds a unit and returns null for an empty tile and for a dead unit (set alive=false); aliveUnits('enemy') filters correctly. Use `createGrid(4,4)` from '../src/map/grid.js'.
Done when `npm test` passes.
