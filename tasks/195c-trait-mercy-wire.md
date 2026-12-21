milestone: M17
check: [ "$(grep -rl healBonus src | wc -l)" -ge 2 ]
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Wire trait 'mercy'. Grep src/combat and src/core for where heal skills compute the healed amount (kind 'heal'). Wrap the amount with healBonus(caster, amount) from src/core/traitEffects.js. Edit that one file only.
