milestone: M30
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read the entire file. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies. Story tone rules: read CHARACTERS.md first. Each dialogue line is a plain string under 40 characters (tests enforce this). Keep exported names and data shapes unchanged. Only speakers allowed: 카일런, 브란, 세렌, 보린, 카엘, 미라, 내레이션 (plus named NPCs/bosses where the file already uses them). NEVER use the old names 알드릭 or 리라 anywhere.

Part 3/7: rewrite src/entities/story.js (92 lines; Read it fully) so it matches the new canon (CHARACTERS.md after task 210a: young 카일런 grows by meeting people). tests/story.test.js MUST still pass: STORY.intro has exactly 5 lines, zoneIntro and bossIntro have exactly 5 groups, ending exactly 6 lines, defeat exactly 2 narration lines, every speaker in [카일런, 브란, 세렌, 보린, 카엘, 미라, 내레이션], every line under 40 chars. Keep exported function names.
- intro (5 lines): a short recap of the prologue, ending with 카일런 resolving to carry the 불씨 ("해볼게요. 한 걸음씩.").
- zoneIntro[0..4]: each group = 1 narration line naming the zone + 1 line from the character who matters in that zone. 0 잿들판: 브란 ("숨 쉬고, 한 발만 내딛어라.") / 1 가시숲: 카엘 ("여긴 내 앞마당이야. 따라와!") / 2 지하묘지: 미라 ("스, 스승님이 여기 계실지도 몰라요.") / 3 불씨 요새: 보린 ("저 연기... 우리 집 대장간이다.") / 4 잿빛 왕좌: 카일런 ("여기까지 같이 와 줘서 고마워요.").
- bossIntro[0..4]: 1 line each, tension plus a hint that the boss is a victim of the fog (ogre x3 zones as villagers/soldiers, 잿빛 기사 = 카스파르, 잿빛 군주 = 하이른).
- ending (6 lines): warm, each of 카일런, 세렌, 미라, 보린 gets one line about what they learned from meeting each other; last line narration: the 회랑 opens. Do not mention a specific ending branch.
- defeat (2 narration lines): keep the same meaning, a little softer ("그래도 불씨는 아직 꺼지지 않았다" style is fine).

If nothing needs fixing, make ONE tiny harmless edit: append the line "210c-story-core verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
