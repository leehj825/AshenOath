milestone: M19
check: node tools/accept5.mjs equipAlign && node tools/accept5.mjs limbJoin
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Limbs were just re-joined (bone midpoint fix in src/entities/rig/figure.js). Audit gear that was placed by eye to work around the old floating limbs: swords, shields, staffs, bows, robes, capes in src/entities/rig/looks*.js attached to wrR/wrL/elR/elL/shR/shL/hipL/hipR/kneeL/kneeR. Grep for those joints; Read only the matching ranges. Fix only gear whose manual offset clearly compensated for the old bug (it now floats or sticks out of the hand/arm). Keep every gear piece attached to its hand joint and within about 1.6 units of the hips.
If nothing needs fixing, make ONE tiny harmless edit: add the line "199a-equip-align verified" to DEV_STATUS.md so the task counts as changed.
