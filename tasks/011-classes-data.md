milestone: M2
Overwrite `src/entities/classes.js` (pure, no imports). Data from GAME_DATA.md sections 2 and 3 (read only lines 17-36 using offset/limit; do not read the entire file).
Export `CLASSES = Object.freeze({...})` keyed by classId; each value is a frozen object `{ id, name, team, maxHp, maxMp, atk, def, mag, res, mov, jump, rangeMin, rangeMax, zoc }`:
 warrior (name '전사', team 'player'): hp40 mp0 atk10 def8 mag0 res3 mov4 jump1 range 1-1 zoc true
 dwarf ('드워프','player'): 46,0,9,10,0,4,3,1 range 1-1 zoc true
 archer ('궁수','player'): 28,0,9,4,0,4,5,2 range 2-4 zoc false
 mage ('마법사','player'): 22,20,3,3,11,7,4,1 range 1-1 zoc false
 cleric ('성직자','player'): 26,16,3,5,8,8,4,1 range 1-1 zoc false
 rogue ('도적','player'): 27,0,8,5,0,3,5,2 range 1-1 zoc false
 goblin ('고블린','enemy'): 20,0,7,2,0,1,4,1 range 1-1 zoc false
 orc ('오크','enemy'): 38,0,11,6,0,2,3,1 range 1-1 zoc true
 goblin_archer ('고블린 궁수','enemy'): 16,0,6,1,0,1,4,1 range 2-3 zoc false
(order of numbers above: maxHp, maxMp, atk, def, mag, res, mov, jump).
Export `getClass(id)` -> the class object, or `undefined`.
Create `tests/classes.test.js`: 9 classes exist; `getClass('dwarf').def === 10`; every class has `rangeMin <= rangeMax`; archer range is 2-4; warrior, dwarf, orc have zoc true and the other 6 false; `getClass('nope')` is undefined.
Done when `npm test` passes.
