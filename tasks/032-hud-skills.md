milestone: M3
Edit `src/ui/hud.js` (DOM only, under 70 lines; read it fully). Imports to add: `getSkill` from '../entities/skills.js'; `canUseSkill` from '../combat/skills.js'.
- Add a third child `skillBar` (a div) under `buttons`.
- In `update(state, selected)`: clear `skillBar.innerHTML`; if `selected` is a player unit, for each id in `selected.skills` create a `<button>` with text `skill.name + ' (' + skill.mp + ')'`, `data-action="skill:" + id`, `disabled = !canUseSkill(selected, id)`; append it to `skillBar`. Also add a line `'MP ' + mp + '/' + maxMp` to the selected unit info when `maxMp > 0`, and a line `'영창 중: ' + getSkill(chant.skillId).name` when `selected.chant`.
- `onAction(cb)`: also attach the same single click listener to `skillBar` (or use one listener on the root that handles clicks from both `buttons` and `skillBar`); callback receives the `data-action` string, e.g. 'skill:fireball'.
Keep the old behavior (info text, 2 buttons). Done when `npm run build` passes (no tests).
