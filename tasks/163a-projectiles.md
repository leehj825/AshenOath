milestone: M14
check: grep -q 'function projectile' src/combat/effects.js && grep -q 'function explosion' src/combat/effects.js && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/combat/effects.js`. Add `projectile(fromX, fromY, toX, toY, color, arc = 0.8)`: a glowing small sphere with a short trail flying in an arc over 0.25s, then burst at the target. Add `explosion(x, y, color = 0xff7a30)`: an expanding ground ring plus a burst plus sparks if available. Update/clear/export them.
