milestone: M19
check: node tools/accept5.mjs headBoxB2 && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. Keep every joint name, parent and rest position unchanged so mocap clips still drive the figure. If nothing needs changing, append the line '<task-name> verified' to AUDIT_LOG.md in the repo root (create it if missing); do NOT write DEV_STATUS.md.

Use the look.head options in figure.js (read only the head options part first). Replace big spheres on the head (hoods, hair, skulls) with boxes or cones; the check fails on any sphere with radius above 0.12. Every look needs one box skull at least 0.18 wide and 0.16 high. Use a different skull size per look. Style reference (read only these ranges): /Users/hjapp/projects/model_check/src/builders/deepward.js lines 183-205 and 402-440. Deepward look = flat-shaded low-poly BOXES, NO round balls for heads.

Edit ONLY src/entities/rig/looksUndead.js. goblin_shaman: box head under a box-and-cone hood; skeleton: bare box skull with dark eye-socket boxes; shield_guard: boxy helmet.
