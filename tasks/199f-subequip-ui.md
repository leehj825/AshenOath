milestone: M19
check: node tools/accept6.mjs abilities && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Polish the sub-skill equip screen (src/ui/partyScreen.js; grep subSkills; read only those ranges). Make select and unequip work with one tap each, show the slot limit, and refuse (with a Korean message) a duplicate or over-limit equip instead of silently ignoring it.
If nothing needs fixing, make ONE tiny harmless edit: append the line "199f-subequip-ui verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
