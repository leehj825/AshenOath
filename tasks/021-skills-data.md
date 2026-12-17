milestone: M3
Create `src/entities/skills.js` (pure, no imports). Data from GAME_DATA.md section 4 "스킬" (read only lines 40-60 using offset/limit; do not read the entire file).
Export `SKILLS = Object.freeze({...})`, each value a frozen object `{ id, name, kind, mp, rangeMin, rangeMax, power, chant }`:
 fireball: name '화염구', kind 'damage', mp 8, rangeMin 2, rangeMax 4, power 6, chant true
 heal: name '치유', kind 'heal', mp 6, rangeMin 1, rangeMax 3, power 8, chant false
Export `getSkill(id)` -> the skill object or `undefined`.
Create `tests/skills-data.test.js`: both skills exist; fireball.chant true and heal.chant false; every skill has rangeMin <= rangeMax; `getSkill('nope')` is undefined.
Done when `npm test` passes.
