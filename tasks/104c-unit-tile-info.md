milestone: M8
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if an intended change breaks it). Done when `npm run build` and `npm test` pass.
This is ONE SMALL STEP: touch only the file(s) named below. Start editing quickly.
Create `src/ui/infoPanel.js` (small fixed DOM panel, pointer-events none, `showInfo(data)` / `hideInfo()`) and edit ONLY the hover handling in `src/core/battleController.js`: hovering a tile shows the terrain name and its effect (move cost, defense, resistance, height, read from config); hovering a unit also shows name, class, level, HP, attack, defense, move. Korean labels. Diff in battleController under 30 lines.
