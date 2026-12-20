milestone: M12
check: grep -q 'growthSection(u' src/ui/partyScreen.js && grep -q 'overflow' src/ui/partyScreen.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 10 lines. All UI text is Korean.

Edit ONLY `src/ui/partyScreen.js`. Import `growthSection` from './growthPanel.js'. In `render()`, just before `right.appendChild(btn('닫기', close));` add `right.appendChild(growthSection(u, party, changed));`.
Make the screen scroll on small screens: add `max-height:92vh;overflow-y:auto;` to the `wrap` style.
