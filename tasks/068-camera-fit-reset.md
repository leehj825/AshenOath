milestone: M6
Edit only `src/core/cameraControls.js` and its test (`tests/cameraControls.test.js`). Add `fitToMap(width, height)`: sets zoom so the whole map fits the viewport (same limits 0.3..2.5) and centers the pan on the map center. Add key bindings: `F` or `Home` calls fitToMap with the last known map size; `R` resets to zoom 1 centered. Export a pure helper `computeFitZoom(mapW, mapH, viewW, viewH)` and unit-test it (bigger map -> smaller zoom; clamped to limits).
Do not touch main.js here. Done when `npm test` and `npm run build` pass.
