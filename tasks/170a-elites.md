milestone: M14
check: node tools/accept3.mjs elites
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY `src/entities/elites.js`. Export `ELITES = { brute: {name:'난폭한', atkMult:1.4}, tough: {name:'굳센', hpMult:1.4, def:1}, swift: {name:'날쌘', mov:2} }` and `applyElite(unit, id)`: applies the values (Math.round; hp = new maxHp when hpMult), sets unit.elite = id, prefixes the name ('난폭한 오크'), returns unit.
