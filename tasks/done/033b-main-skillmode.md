milestone: M3
Edit `src/main.js` ONLY. Use Grep to find `hud.onAction`, the tile click handler and the place where `selected` is assigned; read only those line ranges with offset/limit (never the whole file).
1) Imports: `useSkill, getSkillTargets` from './combat/skills.js'.
2) Add `let skillMode = null;` (skillId string or null).
3) In `hud.onAction`: if `action` starts with 'skill:', and `selected` is non-null, set `skillMode = action.slice(6)` and highlight `getSkillTargets(state, selected, skillMode)` tiles with the existing highlight call as 'attack'. If `selected` is null ignore. Keep the existing 'wait'/'end' branches unchanged.
4) In the tile click handler, at the very top: if `skillMode` and the clicked (x,y) is one of `getSkillTargets(...)`, call `const r = useSkill(state, selected, skillMode, x, y)`; if r is truthy call `fx.floatText(x, y, r.amount ? '+' + r.amount : '영창!', r.amount ? '#7CFC7C' : '#c090ff')`, then `skillMode = null; selected = null; hi.clear(); afterAction(); return;`. If skillMode is set but the click is not a target, set `skillMode = null` and continue normal handling.
5) Wherever `selected` changes to another unit, also set `skillMode = null`.
Done when `npm run build` and `npm test` pass. Stop after that.
