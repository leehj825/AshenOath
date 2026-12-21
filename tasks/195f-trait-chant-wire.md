milestone: M17
check: [ "$(grep -rl chantRangeBonus src | wc -l)" -ge 2 ]
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Wire trait 'chantRange'. Grep src/combat and src/core/chantZones.js for where a chant skill's rangeMax (or radius) is used for targeting. Add chantRangeBonus(caster) to the max range for chant skills (skill.chant === true) only. Edit one file (two at most if the targeting UI reads a different function; keep both consistent).
