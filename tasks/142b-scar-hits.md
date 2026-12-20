milestone: M12
check: node tools/accept.mjs scarwire
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 20 lines. All UI text is Korean.

Edit `src/combat/actions.js` and `src/combat/skills.js` only.
actions.js: in `attackUnit`, after damage is applied set `target.lastHit = 'blade'`; in the counter branch set `attacker.lastHit = 'blade'`.
skills.js: in `resolveChants`, set `target.lastHit = 'fire'` for every victim damaged. In `useSkill`, the heal amount becomes `Math.min(target.maxHp - target.hp, Math.round((unit.mag + skill.power) * healMult(target)))`, importing `healMult` from '../entities/scars.js'.
