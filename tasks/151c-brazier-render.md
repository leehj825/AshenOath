milestone: M13
check: grep -q 'brazier' src/map/mapRenderer.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/map/mapRenderer.js`. In `buildMap`, for tiles with type 'brazier' add on top of the tile a small bowl (dark cylinder) with an orange emissive flame cone, added to `group`. Share the geometries/materials and push them into the disposables list.
