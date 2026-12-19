milestone: M8
check: node tools/accept.mjs threat && grep -q threatTiles src/core/battleController.js
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Create `src/core/threat.js` (pure): threatTiles(state) -> Set of 'x,y' keys every living enemy could attack next turn (getMoveTiles plus its own tile, then rangeMin..rangeMax); do not mutate units permanently. Wire in `src/core/battleController.js`: key T toggles showing those tiles with view.hi.show (remove the listener in dispose). Add the hint '[T] 적 위험 범위' to the HUD buttons area.
