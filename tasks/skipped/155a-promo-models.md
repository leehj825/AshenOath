milestone: M13
check: grep -q 'PROMOTED_BUILDS\[' src/entities/unitMesh.js && node tools/check_units.mjs warrior mage goblin
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/entities/unitMesh.js`. Import `PROMOTED_BUILDS` from './modelsPromoted.js' (read the first 20 lines there to see its keys). In `createUnitMesh`, if `unit.branch` has a matching entry use `PROMOTED_BUILDS[...]` instead of the class builder, same call signature.
