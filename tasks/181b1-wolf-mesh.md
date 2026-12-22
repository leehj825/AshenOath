milestone: M16
check: node tools/accept4.mjs wolfMesh
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY `src/entities/unitMesh.js`, createUnitMesh (read only lines ~133-165). Add `import { buildWolf } from './rig/wolfRig.js';` (the file exists now). At the start of the build, if unit.classId === 'ash_wolf': const w = buildWolf(); w.root.scale.setScalar(0.9); group.add(w.root); group.userData.creature = w; (skip BUILDS and the LOOKS branch for it), then keep the shared team ring, unitId and baseScale handling. Do NOT touch animator.js in this task: meshes with userData.creature and no rig must not crash the existing animator (it already returns early when userData.rig is missing).
