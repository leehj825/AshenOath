milestone: M17
check: [ "$(grep -rl ignoresTerrain src | wc -l)" -ge 2 ]
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Wire trait 'terrain'. Grep src/combat and src/core for terrain damage applied when a unit is pushed/knocked onto a hazard tile (lava/spikes/etc, 'push'). If ignoresTerrain(unit) the unit takes no terrain damage. Edit that one file only.
