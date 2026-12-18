milestone: M6
Add `tests/endlessScaling.test.js`: for depths 1..100 the encounter generator produces valid enemy lists (no NaN, counts within configured caps, a boss on every 5th depth, total enemy stat budget non-decreasing on average across 5-depth windows). If a check fails because of a real bug, fix it in `src/core/encounter.js` with the smallest change. Make sure stats have a soft cap so they never overflow past the cap documented in GAME_DATA.md.
Done when `npm test` and `npm run build` pass.
