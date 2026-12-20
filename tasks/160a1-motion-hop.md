milestone: M14
check: node tools/check_motion.mjs hop
Do NOT write new tests; existing tests must pass. All UI text is Korean. Do not plan at length: write the file right away.

Create ONLY `src/core/motion.js` (under 60 lines, no imports, no DOM, no requestAnimationFrame). Export `createMotion()` returning `{ update(dt), busy(mesh), longest(), hop(mesh, to, delay) }`.
Meshes are plain objects with position/scale {x,y,z}; assign numbers directly. `delay` is seconds, default 0.
Keep a Map mesh -> FIFO array of tweens {delay, dur, start, done}. `start()` is called once when the delay is over, captures current values and returns step(k), k in 0..1; the last call is always k=1.
busy(mesh): queue not empty. longest(): max over meshes of remaining seconds (delays + durations), 0 if none.
hop: from current position to `to` {x,y,z}; dur = min(0.55, 0.18 + 0.07 * horizontal distance); ease in-out on x/z; y = linear interpolation + sin(PI*k) * 0.7; for k > 0.8 set scale.y to 0.82 times the original, and restore it at k=1.
