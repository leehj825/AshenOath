milestone: M18
check: grep -q learnAbility src/ui/partyScreen.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md section "직업 성장 (FFT식)".

Edit `src/ui/partyScreen.js` (read it whole). For units with a charId, list the current job JOB_TREE nodes as rows "<skill name> (<jp> JP)": if already in unit.mastered show "습득 완료"; else a button "익히기" that calls learnAbility(u, u.jobId, skill) then refresh, disabled when jp is too low. Show the unit current JP above. Use getSkill from src/entities/skills.js for names. Old-save units (no charId) get nothing.
