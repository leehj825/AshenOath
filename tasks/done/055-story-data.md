milestone: M5
Create `src/entities/story.js` (pure, no imports). Plain Korean text, simple words, short sentences (under 40 characters each). Speakers (exact names): 알드릭, 보린, 리라, 미라, 세렌, 카엘, 그리고 '내레이션'.
Export `STORY` = frozen object with:
- `intro`: array of 5 `{ speaker, text }` (the party swears an oath to carry the last light into the ashen lands; the first line is by '내레이션').
- `zoneIntro`: array of 5 arrays (one per zone, index = zoneIndex), each with 2 `{ speaker, text }` lines that mention the zone name: 잿들판, 가시숲, 가라앉은 지하묘지, 불씨 요새, 잿빛 왕좌.
- `bossIntro`: array of 5 arrays (one per zone), each with 1 line by '내레이션' announcing the boss (ogre for zones 0-2, 잿빛 기사 for 3, 잿빛 군주 for 4).
- `ending`: array of 6 `{ speaker, text }` (zone 5 cleared, the ashen oath is kept, the party looks at the dawn; the last line by '내레이션' says the corridors beneath the ruins are open now = the endless mode).
- `defeat`: array of 2 lines ('내레이션') for a lost battle.
Export `getZoneIntro(zoneIndex)` -> `STORY.zoneIntro[zoneIndex] ?? []`, and `getBossIntro(zoneIndex)` likewise.
Create `tests/story.test.js`: `intro.length === 5`; zoneIntro and bossIntro have length 5; ending length 6; every line has a non-empty string `speaker` among the allowed names and `text` under 40 characters; `getZoneIntro(9)` is an empty array; zone 3 intro text contains '불씨 요새' in at least one line.
Done when `npm test` passes.
