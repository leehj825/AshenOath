milestone: M6
Edit only `src/main.js` (additions under 25 lines; read only the relevant lines with offset/limit, never the whole file). Wire the camera: call `fitToMap(map.width, map.height)` once after each battle map is created; call `focusOn(u.x, u.y)` at each phase start (player phase: first alive player unit; enemy phase: each acting enemy before it moves) and when the player selects a unit.
Done when `npm test` and `npm run build` pass.
