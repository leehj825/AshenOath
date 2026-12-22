milestone: M21
check: node tools/accept5.mjs readyRing && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Replace the 'shrink when acted' indicator with a ground ring. Edit ONLY src/entities/unitMesh.js (setUnitMeshState is near line 265; read lines 161-190 and 250-282 with offset/limit, do not read the whole file).
- In createUnitMesh add a child THREE.Mesh named 'readyRing' on the unit group: a flat RingGeometry (rotated flat, y about 0.03, radius about 0.5-0.62 in unit-local space, so it sits under the feet), MeshBasicMaterial, transparent, depthWrite false, side DoubleSide.
- Player units that can still act (unit.acted false): ring visible, bright (cyan 0x66ffee for player team, gold is reserved for selection), pulsing. Expose group.userData.ringUpdate = (timeSeconds) => {...} that pulses ring opacity (0.55..1) and scale (1..1.12). Call it from wherever unit meshes are updated per frame ONLY if there is already a per-frame hook (grep 'userData' and 'update' in src/core/battleView.js); otherwise just expose it and also animate it from a lightweight requestAnimationFrame-free path: keep it exported only.
- Units that already acted (unit.acted true): ring becomes thin and grey (0x777777, opacity about 0.35, scale 0.85) OR hidden. It must look clearly different from the ready ring. Enemy units: ring red (0xff5544) only while alive, no pulse needed.
- setUnitMeshState must NOT scale the mesh down any more: scale stays exactly baseScale for acted and ready units. Keep the darkening of acted units but soften it from 0.4 to 0.6 of base colour. Make sure the ring material is NOT darkened/cloned by the colour loop (skip the ring in the traverse).
- Dead units hide everything (mesh.visible false already).

If nothing needs fixing, make ONE tiny harmless edit: append the line "201a-ready-ring verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
