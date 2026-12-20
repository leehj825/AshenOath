milestone: M11
check: grep -q 'hud-actionbar' src/ui/hud.js && grep -q "'cancel'" src/ui/hud.js && grep -q "'attack'" src/ui/hud.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

In `src/ui/hud.js` move all action buttons into one bar fixed at the bottom center of the screen.
- The `buttons` element gets class `hud-actionbar`, `position:fixed; left:8px; right:8px; bottom:8px; justify-content:center; z-index:6`, and keeps `flex-wrap:wrap`.
- Order: 공격 (data-action 'attack'), skill buttons, 대기, 이동 취소 (data-action 'cancel'), 턴 종료, 야영.
- In `update`: 공격 is disabled unless a selected player unit has `getAttackTargets(state, selected).length` (import from '../combat/actions.js'); 대기 is disabled with no selection; 이동 취소 is disabled unless `selected && selected.moved && !selected.acted`.
- Move the gear button to the top right under the enemy counter (`top:48px; right:8px`).
In `index.html` delete the `.hud-buttons { flex-direction: column; }` media rule.
