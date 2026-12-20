milestone: M12
check: node tools/accept.mjs learn
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 50 lines. All UI text is Korean.

Create ONLY the pure file `src/core/learn.js` (no three, no DOM). "Learning over a comrade's shoulder".
`export const LEARN_TURNS = 6;` `export const MAX_LEARNED = 2;`
`export const BORROW = { p1: 'powerStrike', p2: 'shieldBash', p3: 'piercingShot', p4: 'emberThrow', p5: 'firstAid', p6: 'daggerThrow' };` (ally unit id -> skill it can teach)
`export function recordTogether(state)`: for every alive player unit `u` and every OTHER alive player unit `a` with max(|dx|,|dy|) <= 1: `u.together ??= {}`, add 1 to `u.together[a.id]`. When that count is >= LEARN_TURNS and `BORROW[a.id]` exists, `u.skills` does not include it and `(u.learned ?? []).length < MAX_LEARNED`: push it to `u.skills` and `u.learned`, make the Korean string `${u.name}: ${a.name}에게서 ${getSkill(id).name} 습득` (getSkill from '../entities/skills.js'), push it to `state.log` and `state.news` (create if missing). Return the array of new strings from this call.
