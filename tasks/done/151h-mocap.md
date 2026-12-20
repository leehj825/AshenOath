milestone: M15
check: node tools/check_rig.mjs mocap
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create ONLY `src/core/mocap.js` by copying tools/ref/mocap.js (export `compile(anims)` and `sample(clips, rig, name, t)`), with two changes:
- `import * as THREE from 'three'` instead of globalThis.THREE.
- Scale pelvis motion to the rig: `rig.hips.position.y = rig.hipsRest + (y - 0.9) * rig.hipsRest; rig.hips.position.z = z * rig.hipsRest;`
Clips are in `src/data/clips.js` (default export); do not open that file and do not import it here.
