milestone: M12
check: grep -q 'export function growthSection' src/ui/growthPanel.js && grep -q 'OATHS' src/ui/growthPanel.js && grep -q 'SCARS' src/ui/growthPanel.js && grep -q 'LEARN_TURNS' src/ui/growthPanel.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 90 lines. All UI text is Korean.

Create ONLY `src/ui/growthPanel.js` (DOM). `export function growthSection(unit, party, onChange)` returns one `div` element:
1. Heading '서약' then one button per entry of `OATHS` ('../entities/oaths.js') showing `name — desc`; the current `unit.oath` is highlighted (gold border). Clicking sets `unit.oath = id` (clicking the current one deletes it) and calls `onChange()`.
2. Heading '흉터' then one line `name — desc` per id in `unit.scars ?? []` (`SCARS` from '../entities/scars.js'), or '없음'.
3. Heading '어깨너머 배우기' then learned skill names (`getSkill` from '../entities/skills.js'), then for each other member `a` of `party` that has `BORROW[a.id]` which the unit lacks: `a.name: 스킬명 count/LEARN_TURNS` using `unit.together?.[a.id] ?? 0`. (`BORROW`, `LEARN_TURNS`, `MAX_LEARNED` from '../core/learn.js'; show only learned names once `MAX_LEARNED` is reached.)
Dark theme inline styles, font-size 13px, buttons left aligned and wrapping text.
