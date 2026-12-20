milestone: M14
check: node tools/check_motion.mjs hop && node tools/check_motion.mjs strike
Do NOT write new tests; existing tests must pass. All UI text is Korean. Do not plan at length: write the file right away.

Edit ONLY `src/core/motion.js` (small file, read it once). Add two methods using the same tween queue as hop:
- lunge(mesh, target, delay): dur 0.3; move x,z toward target: pull back to -0.15 of the distance until k=0.25, dash to 0.65 of the distance at k=0.55, return to the start at k=1.
- knock(mesh, from, delay): dur 0.28; push x,z away from `from` by 0.35*sin(PI*k); rotation.z = original + 0.25*sin(k*PI*4)*(1-k); at k=1 position and rotation.z are exactly the start values.
