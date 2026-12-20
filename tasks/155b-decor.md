milestone: M13
check: grep -q 'buildDecor(' src/core/battleView.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. Read `src/map/decor.js` lines 55-114 for `buildDecor(grid, zoneId)` and what it returns. Build it next to the map using the zone of `state.zoneIndex` (match the id format buildDecor expects), add it to the scene, and remove and dispose it in `dispose`.
