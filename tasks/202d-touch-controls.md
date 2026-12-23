milestone: M22
check: node tools/accept5.mjs camInput && node tools/accept5.mjs camDragDir && node tools/accept5.mjs camOrbit
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Change touch controls in src/core/cameraControls.js (read lines 150-200 only). New scheme for TOUCH only (mouse stays: left drag rotate, right/middle drag pan, wheel zoom):
- ONE finger drag = PAN (pan(dx, dy)). In the pointerdown handler (~line 157) the mode for pointerType 'touch' must be 'pan' instead of the current fallback that rotates.
- TWO fingers: twisting (change of the angle of the line between the two fingers, atan2 of b-a, normalize delta to -PI..PI) = rotateYaw(-deltaAngle, 0); vertical movement of the midpoint = rotateYaw(0, dyMid * 0.005) for tilt; pinch distance change = zoomBy(pinchDist / d) as now. Two-finger parallel movement must NO LONGER pan.
- Track the previous angle in a variable (pinchAngle) set on the second pointerdown and cleared in end(), like pinchDist/pinchMid.
- Keep the 5px drag threshold so short taps still select tiles/nodes, and keep dragged=true behavior for 2 fingers.
- Update the header comment at line 1 to describe the new scheme.

If nothing needs fixing, make ONE tiny harmless edit: append the line "202d-touch-controls verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
