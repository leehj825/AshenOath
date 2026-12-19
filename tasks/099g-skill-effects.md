milestone: M8
check: node tools/accept.mjs effects
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/entities/skills.js`, `src/combat/skills.js`. shieldBash `push:1`: move the surviving target 1 tile directly away from the caster; if that tile is out of bounds, blocked or occupied it stays and takes +4 damage (returned `damage` is the base hit only). piercingShot `ignoreDef:true` (target def and terrain def count as 0). fireball and inferno `radius:1`: when the chant resolves, hit every unit of the opposing team within manhattan 1 of the target tile (one event per victim, even if the centre tile is empty).
