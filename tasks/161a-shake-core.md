milestone: M14
check: node tools/accept3.mjs shake
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY `src/core/shake.js`: `createShake(camera, rng = Math.random)` → `{ trigger(power), update(dt) }`. Uses CONFIG.shake (dur, amount) from src/config.js.
update first removes the offset it added last frame (subtract it), then, while time remains, adds a new random offset (x and y) = (rng()*2-1) * amount * power * (remaining/dur) to camera.position. After the time ends the camera is exactly back. trigger keeps the larger power and restarts the timer.
