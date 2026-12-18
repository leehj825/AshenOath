milestone: M6
Edit only `src/core/cameraControls.js` and its tests. Add `focusOn(x, y, duration = 0.35)`: smoothly pans the camera so tile (x, y) is at screen center (ease-out interpolation advanced by the existing per-frame update(dt)). Cancel the animation if the user drags or presses a pan key. Export pure `easeOut(t)` and `lerp(a, b, t)` helpers and unit-test them (t=0 -> start, t=1 -> end, monotonic).
Done when `npm test` and `npm run build` pass.
