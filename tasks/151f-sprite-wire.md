milestone: M13
check: grep -q 'createSprite(' src/entities/unitMesh.js && grep -q 'isSprite' src/entities/unitMesh.js && node tools/check_units.mjs && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits.

Edit ONLY `src/entities/unitMesh.js`. Use `createSprite` from `./sprites.js`.
1. In createUnitMesh: const sprite = createSprite(unit.classId). If sprite is not null, add it to the group at y = 0.05 INSTEAD of calling the BUILDS builder. Keep addTeamRing and the scale logic. If null, keep current behaviour.
2. Sprites are not meshes (`isSprite`, not `isMesh`). In setUnitMeshState, animateHit and animateKO treat children with `c.isMesh || c.isSprite` the same way, so sprites darken when acted, flash on hit (tint toward red 0xff5555 for sprites) and fade out on KO. Cloning a material keeps its map; if the texture loads after cloning, assign the map to the clone too (simplest: in animateHit/animateKO do not clone sprite materials, change color/opacity and restore them afterwards; in setUnitMeshState do not clone sprite materials, each sprite already has its own).
