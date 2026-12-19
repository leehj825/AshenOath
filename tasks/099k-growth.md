milestone: M8
check: node tools/accept.mjs growth
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Create `src/core/growth.js` (pure): grantExp(unit, amount) -> number of levels gained. CONFIG.growth: base exp per level, maxLevel, gains {maxHp,atk,def,mp,mov}; unit.exp carries over; each level adds maxHp/atk/def/mp (mag+1 if unit.mag>0) and heals the gained hp; mov +1 only on reaching level 5. In `src/combat/actions.js` and `src/combat/skills.js` player units gain exp: 15 per hit or heal, plus CONFIG.growth.perKill on kill; push '레벨 업' log line.
