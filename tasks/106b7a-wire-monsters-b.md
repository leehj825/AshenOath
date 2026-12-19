milestone: M9
check: grep -q 'Object.assign(BUILDS, MONSTER_BUILDS)' src/entities/unitMesh.js && node tools/check_units.mjs necromancer ash_priest
Wiring only. Do NOT write new tests and do NOT rewrite any model. Do not read whole model files.
In src/entities/unitMesh.js confirm MONSTER_BUILDS is imported and assigned into BUILDS. Then add the comment `// monster models: necromancer, ash_priest` above that Object.assign line, and fix any build error for these ids.
