milestone: M11
check: grep -q 'baseColor' src/entities/unitMesh.js && node tools/check_units.mjs warrior mage goblin ogre
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

In `setUnitMeshState` in `src/entities/unitMesh.js`, make units that already acted look dark: traverse the mesh, and for each material store `material.userData.baseColor` once, then set the color to the base color multiplied by 0.4 when `unit.acted`, else the base color. If materials are shared between units, clone them once per unit mesh first. Keep the existing scale behaviour.
