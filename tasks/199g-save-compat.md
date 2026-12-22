milestone: M19
check: node tools/accept5.mjs saveCompat && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Make sure saves and rosters from before M18 load safely: in src/core/save.js loadCampaign and src/core/roster.js applyRoster, a missing jp, mastered, subSkills, owned or jobLog must fall back to defaults (empty), never throw, and never reset level or job. Grep first; read only those functions. Fix only real gaps.
If nothing needs fixing, make ONE tiny harmless edit: append the line "199g-save-compat verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
