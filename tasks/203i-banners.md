milestone: M23
check: node tools/accept5.mjs worldBanners && node tools/accept5.mjs worldNodes && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 9/12: zone ribbon banners (like the reference image). Edit ONLY src/map/worldMap.js: grep for 'makeLabel(ZONES' in build() (the zone name sprite at y 1.6, z -3.6). For each zone add a Group named 'banner-<zi>' with >= 3 meshes behind the label: a coloured ribbon box (3.0 x 0.5 x 0.08, zone colour from the ground colour table 0x6b5f55/0x3f5a35/0x4a5560/0x7a4a3a/0x3a2f45 but brighter by 1.5) plus two small dark triangular tail boxes (rotated 45 degrees) at both ends and two thin wooden pole boxes. Place at the label position minus 0.05 in z, same y. Keep the name sprite readable (the banner is behind it). Push meshes into disposables. Do not change node or picking code.

If nothing needs fixing, make ONE tiny harmless edit: append the line "203i-banners verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
