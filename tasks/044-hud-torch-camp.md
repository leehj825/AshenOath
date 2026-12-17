milestone: M4
Edit `src/ui/hud.js` (DOM only; read the file fully, it should be under 90 lines). Imports to add: `sightRadius` from '../core/torch.js'; `canCamp` from '../core/camp.js'.
- In `update(state, selected)`: add the info line `'Torch ' + state.torch + '/10  Sight ' + sightRadius(state)` right after the turn line, and a line `'Camps left: ' + state.campsLeft`.
- Add one more button next to '대기' and '턴 종료': text '야영' with `data-action="camp"`. In `update`, set its `disabled = !canCamp(state).ok` and its `title` to the reason when disabled (empty string otherwise).
- The existing single-listener `onAction` already forwards `data-action` strings; no change needed there.
Done when `npm run build` passes (no tests).
