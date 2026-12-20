milestone: M14
check: node tools/accept3.mjs motion
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY `src/core/motion.js` (no imports of three, no DOM, no requestAnimationFrame). Export `createMotion()` returning `{ update(dt), busy(mesh), longest(), hop(mesh, to, delay), lunge(mesh, target, delay), knock(mesh, from, delay), die(mesh, done, delay) }`.
Meshes are objects with position/rotation/scale {x,y,z}; assign the numbers directly (do not call THREE methods). `delay` is seconds, default 0.
Each mesh has its own FIFO queue of tweens {delay, dur, start() -> step(k), done}. `start()` runs when the tween begins (after its delay) and captures the current values; step gets k in 0..1; the last call is always k=1.
busy(mesh): queue not empty. longest(): max over meshes of remaining seconds (delays + durations).
- hop: from current position to `to` {x,y,z}; dur = 0.18 + 0.07 * horizontal distance (max 0.55); ease in-out on x/z; y = lerp + sin(PI*k) * 0.7; in the last 20% squash scale.y to 0.82 and back to the original.
- lunge: dur 0.3; offset toward target (x,z only) = 0.65 of the distance: pull back -0.15 for k<0.25, dash to max at k=0.55, return to the start at k=1.
- knock: dur 0.28; push away from `from` by 0.35*sin(PI*k), shake rotation.z by 0.25*sin(k*PI*4)*(1-k); end exactly at the start.
- die: dur 0.6; rotate rotation.x to PI/2, y rises 0.3*sin(PI*k), shrink scale to 0.2 of the original; on finish restore rotation.x, scale and y, then call done.
