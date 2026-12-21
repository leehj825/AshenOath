milestone: M18
check: grep -q equipSub src/ui/partyScreen.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md section "직업 성장 (FFT식)".

Edit `src/ui/partyScreen.js` (read it whole). For units with a charId show "서브 스킬 (a/b)" where a = unit.subSkills length and b = subSlots(u), then each mastered skill that is not native to the current job as a toggle button: equipped ones labelled "해제: <name>" call unequipSub, others "장착: <name>" call equipSub (it returns false when slots are full; then show a short Korean message in an existing message area or via the button title). Refresh after each click. Old-save units get nothing.
