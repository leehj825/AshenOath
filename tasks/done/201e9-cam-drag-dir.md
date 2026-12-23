milestone: M21
check: node tools/accept5.mjs camDragDir && node tools/accept5.mjs camOrbit && node tools/accept5.mjs camInput
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Bug: camera rotation by mouse/touch drag goes the wrong way. Dragging right makes the camera orbit right, so the world appears to turn left. It must feel like grabbing the world: dragging right turns the world right (camera orbits left).
Edit only src/core/cameraControls.js. Read lines 140-190 only.
- In the pointermove handler (about line 153) change `rotateYaw(dx * 0.008, dy * 0.005)` to `rotateYaw(-dx * 0.008, dy * 0.005)`. Keep the dy sign as is.
- Do NOT change orbitOffset (line 35) math; tools/accept5.mjs camOrbit depends on it.
- Q/E keys (about lines 185-186): swap so Q turns the world left and E turns it right, i.e. Q -> rotateYaw(0.2, 0) and E -> rotateYaw(-0.2, 0), consistent with the new drag direction.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201e9-cam-drag-dir verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
