milestone: M19
check: node tools/accept5.mjs wolfLook
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Audit the wolf model in src/entities/rig/wolfRig.js and its use in src/entities/unitMesh.js (grep wolf; read only those ranges). Fix parts that are detached, overlapping or misaligned (legs, head, tail) the same way limbs were fixed: a cylinder between two joints must be centred halfway.
If nothing needs fixing, make ONE tiny harmless edit: append the line "199c-wolf-look-fix verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
