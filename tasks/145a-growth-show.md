milestone: M12
check: grep -q 'SCARS' src/ui/infoPanel.js && grep -q 'OATHS' src/ui/infoPanel.js && grep -q 'curState.news' src/main.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 20 lines. All UI text is Korean.

Edit `src/ui/infoPanel.js` and `src/main.js` only.
infoPanel.js: for a unit, if `u.oath` add a line `서약: ${OATHS[u.oath].name}` and if `u.scars?.length` add a line `흉터: ` + names joined by ', ' (OATHS from '../entities/oaths.js', SCARS from '../entities/scars.js').
main.js: in `onEnd`, in the non-endless victory `showResult` call with title '승리', change `lines: [X]` to `lines: [X, ...(curState.news ?? [])]`, keeping X unchanged.
