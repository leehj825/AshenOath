milestone: M24
check: node tools/accept5.mjs worldFogFar && node tools/accept5.mjs worldMist && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Bug: the world map renders as ONE flat light-blue color (everything is fully fogged). Cause: in src/map/worldMap.js show() (around line 468) the fog is `new THREE.Fog(0x9fb4c8, 20, 48)`, but the world camera is framed far away (camera distance = |worldOffset| ~17 times the fit zoom, often 35-70), so nearly everything is beyond the fog far plane.
Fix: Edit ONLY src/map/worldMap.js. Change the fog to `new THREE.Fog(0x9fb4c8, 80, 200)` so the island and nearby sea are fully visible and only the far horizon fades. Read only lines 460-480 using offset/limit; do not read the entire file. Nothing else changes (hide() still restores the previous fog).

If nothing needs fixing, make ONE tiny harmless edit: append the line "204a-world-fog-fix verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
