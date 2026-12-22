milestone: M17
check: node tools/accept5.mjs lookScale && node tools/accept5.mjs look
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js. Do NOT edit tools/. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/entities/unitMesh.js`, the end of createUnitMesh (lines ~155-165, read only those). It computes `const baseScale = CLASS_SIZES[unit.classId] ?? 1;`. Multiply it by the character's appearance scale: `const ap = unit.charId ? CHARACTERS[unit.charId]?.appearance : null; const baseScale = (CLASS_SIZES[unit.classId] ?? 1) * (ap?.scale ?? 1);` (CHARACTERS is already imported by the previous task 196a1; if the import is missing add `import { CHARACTERS } from './characters.js';`). Keep `group.userData.baseScale = baseScale` and `group.scale.setScalar(baseScale)`. Units without charId or with an unknown charId must keep the exact old scale.
