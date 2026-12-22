milestone: M17
check: node tools/accept5.mjs look
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js. Do NOT edit tools/. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/entities/unitMesh.js`, function createUnitMesh (lines ~135-145, read only those). Smallest possible change, colours only (NO scale, NO new parts, do NOT touch unitParts.js or rig/):
1. Add `import { CHARACTERS } from './characters.js';` at the top.
2. Right after `const look = LOOKS[unit.classId];` build `const ap = unit.charId ? CHARACTERS[unit.charId]?.appearance : null;` and, if `look && ap`, make `const lk = { ...look, colours: { ...look.colours, skin: ap.skin, hair: ap.hair, body: ap.accent, ...(look.colours.robe !== undefined ? { robe: ap.accent } : {}) } };` and use `lk` instead of `look` for buildFigure, `f.look` and `group.userData.ranged`. When ap is missing, `lk` is the original `look` (units without charId or with an unknown charId must not change at all).
Do not clone or edit materials. buildFigure already reads colours.skin / hair / body.
