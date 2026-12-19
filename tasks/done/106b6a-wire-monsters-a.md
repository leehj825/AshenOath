milestone: M9
check: grep -q 'Object.assign(BUILDS, MONSTER_BUILDS)' src/entities/unitMesh.js && node tools/check_units.mjs ash_wolf skeleton shield_guard
Wiring only. Do NOT write new tests and do NOT rewrite any model. Do not read whole model files.
Add `import { MONSTER_BUILDS } from './modelsMonster.js';` and `Object.assign(BUILDS, MONSTER_BUILDS);` next to the PARTY_BUILDS lines.
Also add the comment `// monster models: ash_wolf, skeleton, shield_guard` above the MONSTER_BUILDS Object.assign line (even if it is already wired).
