milestone: M8
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if an intended change breaks it). Done when `npm run build` and `npm test` pass.
This is ONE SMALL STEP: touch only the file(s) named below. Start editing quickly.
Edit ONLY `src/ui/dialogue.js`: add a '건너뛰기' button to showDialogue that ends the whole scene at once and calls onDone exactly once (stopPropagation so it does not also advance). The Escape key does the same. Do not change showChoice.
