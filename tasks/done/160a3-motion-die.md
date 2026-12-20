milestone: M14
check: node tools/accept3.mjs motion && node tools/check_motion.mjs die
Do NOT write new tests; existing tests must pass. All UI text is Korean. Do not plan at length: write the file right away.

Edit ONLY `src/core/motion.js` (small file, read it once). Add die(mesh, done, delay) using the same tween queue: dur 0.6; rotation.x goes to PI/2, position.y rises by 0.3*sin(PI*k), scale shrinks to 0.2 of the original. At k=1 restore rotation.x, scale and position.y, then call done().
