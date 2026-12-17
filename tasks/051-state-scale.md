milestone: M5
Edit `src/core/state.js` (short file; read it fully). Add and export `scaleUnit(unit, scale)`: multiplies `maxHp` and `atk` by `scale` with `Math.round`, sets `hp = maxHp`, and returns the same unit. Scale 1 changes nothing. Do not touch other fields.
Update `tests/state.test.js`: orc (hp 38, atk 11) scaled by 1.5 -> maxHp 57, hp 57, atk 17 (11*1.5 = 16.5 rounds to 17); scale 1 leaves goblin hp 20 atk 7; def and mag unchanged after scaling.
Done when `npm test` passes.
