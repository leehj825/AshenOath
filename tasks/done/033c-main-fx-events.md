milestone: M3
Edit `src/main.js` ONLY. Use Grep to find `endPhase(`, `attackUnit(` and `refreshMeshes`; read only those line ranges with offset/limit (never the whole file).
1) Add a helper function `showEvents()` near `refreshMeshes`: for each `ev` in `state.events` that has `targetId`, find `t = state.units.find(u => u.id === ev.targetId)`; if t exists call `fx.burst(t.x, t.y)` and `fx.floatText(t.x, t.y, '-' + ev.damage, '#ff8080')`.
2) Call `showEvents()` right after every `endPhase(state)` call.
3) In `refreshMeshes`, for every unit u call `fx.chantMarker(u, !!u.chant && u.alive)`.
4) After a successful `attackUnit(...)` call by the player, call `fx.floatText(target.x, target.y, '-' + damage, '#ffffff')` using the damage value the function returns (if it returns nothing, skip this item).
Done when `npm run build` and `npm test` pass. Stop after that.
