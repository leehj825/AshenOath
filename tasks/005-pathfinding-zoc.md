milestone: M1
Edit `src/map/pathfinding.js` (small file; reading it whole is fine). Keep `reachable` working and add ZOC + two helpers.
1) ZOC rule inside `reachable`: a tile is a "zoc tile" if any of its neighbors4 holds a unit that is an enemy of `opts.team` AND has `zoc === true`. When BFS pops a tile that is a zoc tile and is NOT the start tile, do not expand from it (it may be entered and is in the result, but nothing beyond it is reached through it). The start tile always expands normally, even if it is a zoc tile.
2) Add export `isZocTile(grid, x, y, units, team)` -> boolean implementing the check above; use it in `reachable`.
3) Add export `standableTiles(reach, units)` -> array of `{x, y}` from the `reach` Map (values) that are NOT occupied by any unit in `units` (compare x,y). The start tile stays only if free of other units: treat the start as standable (cost 0) too.
4) Add export `pathTo(reach, x, y)` -> array of `{x, y}` from the start's neighbor to the target, following `from` links; returns `[]` if the target key is missing or is the start.
Add tests to `tests/pathfinding.test.js` (append; read only the last 10 lines using offset/limit to see imports, do not read the entire file):
 - Helper in the test: build a 7x3 grid, set every tile with y != 1 to `blocked: true` (a 1-tile corridor along y = 1). Start (0,1), move 6, opts.team 'player'.
 - Corridor with an enemy `{x:3,y:1,team:'enemy',zoc:true}` placed in the corridor: '2,1' is present, '3,1' is absent (enemy tile), '4,1' is absent.
 - Corridor with an enemy `{x:3,y:2,team:'enemy',zoc:true}` placed on a blocked tile beside the corridor: '2,1' present, '3,1' present (zoc tile, entered), '4,1' absent (stopped at the zoc tile).
 - Same as the previous test but `zoc: false`: '4,1' present.
 - With no units: '6,1' present.
 - pathTo on a straight corridor: start (0,0) move 3 target (3,0) returns `[{x:1,y:0},{x:2,y:0},{x:3,y:0}]`.
 - standableTiles excludes a tile occupied by an ally.
Done when `npm test` passes.
