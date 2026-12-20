milestone: M13
check: node tools/accept2.mjs rewards
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY the pure file `src/core/rewards.js`. `export function rollLoot(zoneIndex, isBoss, rng, count = 3)`: returns up to `count` DISTINCT item ids from `ITEMS` ('../entities/items.js') whose rarity is: epic if isBoss or zoneIndex >= 4, rare if zoneIndex >= 3, else common. Pick with `rng()` (fallback Math.random), without repetition.
