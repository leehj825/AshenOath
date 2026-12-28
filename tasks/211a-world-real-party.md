milestone: M31
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read the entire file. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (THREE primitives via src/entities/rig/figure.js buildFigure), never image sprites. Keep exported names and data shapes unchanged. Work in small steps and finish within 20 minutes.

Part 1/4: the world map must show the REAL party (campaign.party), not a fixed 4-job set.
1) src/entities/unitMesh.js lines ~172-179 build a look with the character appearance (skin/hair/accent colours) from CHARACTERS[charId].appearance. Read only lines 160-185 using offset/limit; do not read the entire file. Extract that colour-merge into one exported helper in a NEW small file src/entities/partyLook.js, e.g. export function lookForMember(member) returning the merged look (use LOOKS[CHARACTERS[charId].jobId or member.jobId] and CHARACTERS[charId].appearance). Make unitMesh.js call the helper (behaviour unchanged).
2) src/map/worldMap.js: PARTY_LOOKS at line 18 and buildParty at lines ~448-474. Read only lines 440-480 using offset/limit; do not read the entire file. Replace the fixed list by campaign.party (array of {charId, jobId}); if it is missing or empty fall back to the old four looks. Use lookForMember for each member, keep the same scaling and spacing code, and apply the same chibi look. Also call chibi/appearance scale if the battle does (CHARACTERS[charId].appearance.scale).
3) If the party changes (join/leave) the world map must rebuild the party group: Grep for where buildParty is called and make sure it uses the current campaign.
Check with: node tools/check_units.mjs && npx vitest run
If nothing needs fixing, append the line "211a verified" to AUDIT_LOG.md in the project root (NEVER use DEV_STATUS.md).
