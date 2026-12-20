milestone: M15
check: test -f models.html && node --check src/preview.js && grep -q 'createAnimator' src/preview.js && grep -q 'createUnitMesh' src/preview.js && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create TWO files so the player can look at every character up close (dev server: /models.html).
1. `models.html`: full-screen page, dark background, a bottom bar with buttons 대기, 달리기, 공격, 피격, 쓰러짐, loading `/src/preview.js` as a module.
2. `src/preview.js` (under 100 lines): THREE scene with hemisphere + directional light and a floor; OrbitControls from 'three/examples/jsm/controls/OrbitControls.js' (rotate and pinch zoom). For each key of LOOKS (src/entities/rig/looks.js) createUnitMesh({id:key, classId:key, team:'player'}), lay them out in rows of 6, `anim.add(mesh)`. Buttons call anim.play(mesh, name) for all meshes (attack = mesh.userData.rig.look.attack, hit, die); 달리기 toggles moving every mesh in a small circle so the run clip plays. Render loop calls anim.update(dt).
