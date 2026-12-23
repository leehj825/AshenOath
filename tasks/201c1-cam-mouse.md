milestone: M21
check: node tools/accept5.mjs camOrbit && node tools/accept5.mjs camInputMouse && npx vitest run tests/cameraControls.test.js && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 1 of 2: MOUSE rotation and pan in createCameraControls (src/core/cameraControls.js, pointer handlers around lines 100-150). Use orbitOffset from the same file (already exported). Touch gestures come in the next task, keep the existing touch behaviour working.
- Mouse left button drag = ROTATE: yaw += dx*0.008, pitch += dy*0.005 (sign of your choice but consistent), then call scene.setView(newOffset). The target must not move.
- Mouse right button (or middle) drag = PAN (existing pan(dx,dy)). Always preventDefault on the canvas 'contextmenu' event.
- Keep the 5px DRAG_PX threshold so a plain click still selects tiles/nodes (the capture 'click' guard stays). Decide the gesture by the pointerdown button and pointerType, remembered per pointer (test events give e.pointerType, e.button, e.buttons).
- Track the current camera offset inside cameraControls: start from CONFIG.camera.offset and reset it to the offset passed to frame(center, points, offset) (and in resetView) so rotation keeps working after switching between battle and world map. After rotating, the 'F' fit must still use the current offset.
- Keep fitToMap/frame/focusOn/ensureVisible/update API unchanged. Do not change src/core/scene.js unless needed.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201c1-cam-mouse verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
