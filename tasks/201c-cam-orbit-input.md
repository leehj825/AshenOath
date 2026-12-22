milestone: M21
check: node tools/accept5.mjs camInput && node tools/accept5.mjs camOrbit && npx vitest run tests/cameraControls.test.js && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Wire rotation and pan input in createCameraControls (src/core/cameraControls.js, pointer handlers around lines 100-150). Use orbitOffset from the same file (already exported).
Input spec (mouse AND touch, battle AND world map, same controls):
- Mouse left button drag (or one-finger touch drag) = ROTATE: yaw += dx*0.008, pitch += dy*0.005 (drag up tilts view lower, sign of your choice but consistent), then call scene.setView(newOffset). The target must not move.
- Mouse right button drag (or middle button) = PAN (existing pan(dx,dy)). Always preventDefault on the canvas 'contextmenu' event.
- Two-finger touch: midpoint movement = PAN, finger-distance change = pinch ZOOM (existing zoomBy). Two fingers moving in parallel must not rotate.
- Keep the 5px DRAG_PX threshold so a plain tap/click still selects tiles/nodes (the capture 'click' guard stays). Decide the gesture by the pointerdown button and pointerType, remembered per pointer (events in tests give e.pointerType, e.button, e.buttons).
- Track the current camera offset inside cameraControls: start from CONFIG.camera.offset and reset it to the offset passed to frame(center, points, offset) (and in resetView) so rotation keeps working after switching between battle and world map. After rotating, the 'F' fit must still use the current offset.
- Keyboard: Q and E rotate yaw by -/+ 0.2 rad; keep the other keys.
- Keep fitToMap/frame/focusOn/ensureVisible/update API unchanged. Rotation changes setView only; do not change src/core/scene.js unless needed (scene.setView(offset) already recomputes the camera).

If nothing needs fixing, make ONE tiny harmless edit: append the line "201c-cam-orbit-input verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
