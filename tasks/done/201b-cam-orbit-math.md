milestone: M21
check: node tools/accept5.mjs camOrbit && npx vitest run tests/cameraControls.test.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Add pure orbit math to src/core/cameraControls.js (read only lines 1-40 and the return line at the end).
Export a pure function orbitOffset(offset, dYaw, dPitch) -> {x,y,z}: offset is the camera offset from the target (x,y,z). Rotate it around the vertical axis by dYaw radians (yaw 90deg maps {9,11,9} to {9,11,-9}), change its elevation angle by dPitch radians, clamp elevation to [0.2, 1.4] radians, and keep the vector length unchanged. Handle any offset including the world map one {0,13,11}. Do not touch the pointer handlers in this task. Existing tests/cameraControls.test.js must still pass.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201b-cam-orbit-math verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
