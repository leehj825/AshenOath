milestone: M17
check: node tools/accept5.mjs traitFx
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Create ONLY `src/core/traitEffects.js` (pure, no DOM). Units carry `unit.trait` (see src/entities/traits.js). Export:
- `onHit(unit)`: for trait 'tough' only: unit.toughStacks = min(3, (unit.toughStacks ?? 0) + 1) and unit.def += 1 per new stack (so total bonus never exceeds +3).
- `resetBattle(unit)`: undo the tough bonus (unit.def -= unit.toughStacks; toughStacks = 0).
- `healBonus(unit, amount)`: trait 'mercy' -> Math.round(amount * 1.3), else amount.
- `lootBonus(unit)`: trait 'plunder' -> 1, else 0.
- `ignoresTerrain(unit)`: trait 'terrain'.
- `chantRangeBonus(unit)`: trait 'chantRange' -> 1, else 0.
