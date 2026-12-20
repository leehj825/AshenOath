milestone: M12
check: node tools/accept.mjs promoskills
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

Edit ONLY `src/entities/skills.js`. The promotion skills in `PROMO_SKILLS` (`src/entities/promotions.js`) are missing from `SKILLS`, so they never appear in game.
Add these entries to `SKILLS` with the existing `makeSkill(id, name, kind, mp, rangeMin, rangeMax, power, chant, level, description, stat, cd, extra)`: guardStrike, rageCleave, bulwark, runeBolt, preciseShot, sharpShot, meteor, darkBolt, holyStrike, backstab, shadowStep.
Copy name, kind, mp, range, power, chant from `PROMO_SKILLS`. level=1 for all. description: one short Korean sentence. stat: 'mag' for bulwark, runeBolt, meteor, darkBolt; 'atk' for the rest. cd: 2 for every mp=0 skill, else 0. meteor gets `{ radius: 1 }`.
Also add two more: `emberThrow` ('불씨 던지기', damage, mp 0, range 1-2, power 4, stat 'atk', cd 3, level 1) and `firstAid` ('응급 처치', heal, mp 0, range 1-1, power 6, cd 3, level 1).
