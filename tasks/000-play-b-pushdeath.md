milestone: M16
check: node tools/accept_fix.mjs push
Bug: a unit that reaches hp 0 from the push bonus damage (water, brazier, fall, bump) stays alive.
Read only lines 92-135 of src/combat/skills.js using offset/limit; do not read the entire file.
In useSkill, in the `skill.kind === 'damage'` branch, after `if (bonus) target.hp = Math.max(0, target.hp - bonus);` also set `target.alive = false` and `target.chant = null` when target.hp === 0. This must happen before `const killed = !target.alive;`. Change nothing else.
