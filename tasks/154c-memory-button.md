milestone: M13
check: grep -q "'burn'" src/ui/hud.js && grep -q 'burnMemory(' src/core/battleController.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Add the button to use memory burning. Edit `src/ui/hud.js` and `src/core/battleController.js` only.
hud.js: next to the wait button add a button '기억 태우기' with dataset.action = 'burn', disabled unless `selected && canBurn(selected)` ('../core/memory.js'); title '주변 적 모두에게 피해. 최대 체력이 영구히 3 줄어든다'.
battleController.js: in the `view.hud.onAction` handler add an `action === 'burn'` branch that works like the 'wait' branch but first asks `window.confirm('기억을 태울까요? 최대 체력이 영구히 줄어듭니다.')`, then calls `burnMemory(state, selected)`. Make sure victory is checked and the view refreshed the same way as after an attack.
