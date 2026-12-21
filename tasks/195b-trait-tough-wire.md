milestone: M17
check: [ "$(grep -rl onHit src | wc -l)" -ge 2 ]
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Wire trait 'tough'. Grep src/combat and src/core for the single place where damage is applied to a unit (e.g. applyDamage / hp -= / attack resolution). After a unit with hp > 0 takes damage, call onHit(unit) from src/core/traitEffects.js. Units are rebuilt every battle so no reset call is needed. Edit that one file only.
