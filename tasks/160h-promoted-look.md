milestone: M15
check: grep -q 'unit.branch' src/entities/unitMesh.js && npm run build --silent && node tools/check_units.mjs warrior mage
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY `src/entities/unitMesh.js`. For a rigged unit with `unit.branch` set (promoted), add to `f.j.torso` a gold cape (box, PAL.gold, behind at -z) and to `f.j.head` a small gold crown-like ring (torus), using `add`, `box`, `torus`, `PAL` from './unitParts.js'.
