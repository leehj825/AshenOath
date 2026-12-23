milestone: M23
check: node tools/accept5.mjs worldLandC && node tools/accept5.mjs worldLandB && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 6/12: landmark throne. Edit ONLY src/map/worldLandmarks.js (read it fully). Add 'landmark-throne' (>= 25 meshes, footprint <= 2 x 2, height <= 2.8, base y from islandHeight, at x = zoneX + 1.6, z = -1.6): a black throne dais with 3 steps, a tall-backed stone throne (boxes) in the middle, four purple spires (stacked cones, 0x6a3fa0 with emissive 0x2a1050) around it at different heights, a ring of small floating-looking dark shards (boxes lifted 0.2-0.5 above ground), and an emissive violet orb (sphere, emissive 0xa060ff) above the throne.

If nothing needs fixing, make ONE tiny harmless edit: append the line "203f-landmarks-c verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
