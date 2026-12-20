milestone: M15
check: node tools/check_rig.mjs rigmotion && node tools/accept3.mjs motion
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY `src/core/motion.js`.
- When each tween starts, call `mesh.userData?.onTween?.(kind, point)` with kind 'hop' | 'lunge' | 'knock' | 'die' (point = the target / from position, undefined for die).
- If `mesh.userData.rig` exists: hop moves x/z/y linearly with NO arc and NO squash (the run animation shows the movement); die does not rotate, raise or shrink the mesh, it just waits 0.9s and then calls done.
- If `mesh.userData.ranged`: lunge does not move the mesh (same duration).
Meshes without userData.rig must behave exactly as before.
