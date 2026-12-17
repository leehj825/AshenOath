milestone: M5
Create `src/entities/zones.js` (pure, no imports). Data from GAME_DATA.md section 4 table "권역" (read only lines 70-95 using offset/limit; do not read the entire file).
Export `ZONES` = frozen array of 5 frozen objects `{ index, id, name, pool, boss, nodes }` where `nodes` is the frozen array `['battle','battle','boss']`:
 0 ashfield '잿들판' pool ['goblin','goblin_archer'] boss 'ogre'
 1 thornwood '가시숲' pool ['goblin','goblin_archer','goblin_shaman'] boss 'ogre'
 2 crypt '가라앉은 지하묘지' pool ['orc','goblin_shaman','goblin_archer'] boss 'ogre'
 3 fortress '불씨 요새' pool ['orc','goblin_shaman'] boss 'ash_knight'
 4 throne '잿빛 왕좌' pool ['orc','goblin_shaman','goblin_archer'] boss 'ash_lord'
Export `getZone(index)` -> `ZONES[index % ZONES.length]` (for negative or non-integer input return `ZONES[0]`).
Create `tests/zones.test.js`: 5 zones; zone 4 boss is 'ash_lord'; every pool and boss classId exists via `getClass` from '../src/entities/classes.js'; every pool class has team 'enemy'; `getZone(7).id === 'crypt'`; `getZone(-1).id === 'ashfield'`.
Done when `npm test` passes.
