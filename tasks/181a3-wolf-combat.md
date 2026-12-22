milestone: M16
check: node tools/accept4.mjs wolf
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY `src/entities/rig/wolfRig.js` (read it all, it is short). Add the three one-shot motions to pose(name, t), each a pure function of t seconds after the rest reset: bite = lunge within 0.7s (head and chest forward/down, jaw.rotation.x opens then snaps shut); hit = body recoil backward (body.position.z negative, head up) and flinch within 0.4s then back to rest; die = collapses sideways over 0.9s (root.rotation.z toward PI/2, body lowered) and stays down for t beyond 0.9 (clamp). All five clips must change the parts between t=0 and t=0.25. Keep the file under 150 lines.
