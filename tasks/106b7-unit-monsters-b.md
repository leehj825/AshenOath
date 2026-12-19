milestone: M9
check: grep -q modelsMonster src/entities/unitMesh.js && node tools/check_units.mjs necromancer ash_priest
OVERRIDE of the test rule: do NOT write new tests; this task is about visuals. Existing tests must still pass. Large files: Grep for the target spot, then Read only that range with offset/limit. Keep each created file under 120 lines. Do ALL items listed below before you stop. Done when `npm run build` and `npm test` pass.

Rules for unit models: build from three.js primitives, flatShading, low poly. Every part mesh must be a DIRECT child of the group returned by createUnitMesh (click picking relies on this; no nested groups). Keep group.userData.unitId/baseScale, the team ring, and the existing animateAttack/animateHit/animateKO exports working (if a hit flash or fade changes materials, clone materials per unit so other units are not affected). Share geometries via a cache. The silhouette alone (ignoring colour) must tell the classes apart from the fixed diagonal battle camera: make weapons and headgear oversized. Each unit uses at least 2-3 colours (cloth, skin, metal/leather). The model faces +Z.
Add to `src/entities/modelsMonster.js` (created by the previous step): necromancer (tall dark hooded robe, pale face, skull-topped staff with a green orb), ash_priest (tall mitre, long ash-white robe with red trim, censer on a chain). Register both in unitMesh.js.

Colour rule: never paint a model in one colour or only shades of it. Use PAL from unitParts.js (skin, eye, hair, steel, iron, gold, bone, leather, wood, red, gem) for face, eyes, weapons and trim, as modelsParty.js does; give skin, clothes, metal and weapon clearly different hues. Every humanoid has two visible eyes on the +Z side.
Verify with: node tools/check_units.mjs necromancer ash_priest
