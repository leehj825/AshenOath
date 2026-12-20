milestone: M11
check: grep -q 'createInfoPanel' src/core/hover.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

`src/ui/infoPanel.js` (createInfoPanel) exists but is never used. In `src/core/hover.js`, create one panel and on `pointermove` show it: for a living unit on the hovered tile `showInfo({ kind: 'unit', unit }, x, y)`, otherwise `showInfo({ kind: 'terrain', type, terrain, height }, x, y)` using the grid tile (Grep how `src/map/grid.js` and `CONFIG.TERRAIN` store them). Call `hideInfo` when nothing is picked or on pointerleave, and `dispose` it with the hover. When the forecast is shown, hide the info panel. Keep the panel inside the window (flip to the left/top near the edges). Do not edit the controller.
