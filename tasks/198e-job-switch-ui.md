milestone: M18
check: grep -q switchJob src/ui/partyScreen.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md section "직업 성장 (FFT식)".

Edit `src/ui/partyScreen.js` (read it whole) and nothing else unless an import needs it. For units with a charId: under the existing job line show current JP ("JP N") and, for each job in the union of the shared pool (getPool(flags) from core/jobPool.js, `flags` is already in scope; empty when null) and unit.owned, minus current jobId, a button "직업 변경: <name>" calling switchJob(u, id, getPool(flags) ?? []) from core/abilities.js then the existing refresh. Do not remove the job-pick buttons from 192a. Units without charId (old saves) keep working and get no new UI. Switching is camp-only: this screen is already the camp screen.
