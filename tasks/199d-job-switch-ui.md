milestone: M19
check: node tools/accept6.mjs abilities && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Polish the job switch screen (src/ui/partyScreen.js; grep job and switch; read only those ranges). Make buttons clearly labelled, show the current job, show why a job is unavailable (Korean text), and never allow a switch that leaves a unit without a job.
If nothing needs fixing, make ONE tiny harmless edit: append the line "199d-job-switch-ui verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
