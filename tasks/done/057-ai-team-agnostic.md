milestone: M5
Edit `src/entities/enemyAI.js` (about 100 lines; read it fully). Make `decideAction` and `decideCast` work for either team, so it can drive an auto-play test: wherever the code finds "alive player units" or hard-codes team 'player', use "alive units whose team differs from `unit.team`" instead (`state.units.filter(u => u.alive && u.team !== unit.team)`). Behavior for enemy units must stay identical. Add no new exports.
Update `tests/enemyAI.test.js`: add a test where a PLAYER warrior next to an enemy goblin gets `decideAction(...).attack === goblin`; and a test where a player warrior 6 tiles from an enemy returns a `moveTo` closer to the goblin. Existing tests must still pass.
Done when `npm test` passes.
