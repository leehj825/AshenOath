milestone: M3
Edit `src/entities/classes.js` (about 35 lines; read it fully). Do these 3 changes only:
1) Add a `skills` field (a frozen array) to EVERY class: mage `['fireball']`, cleric `['heal']`, all other existing classes `[]`.
2) Add 4 new enemy classes (same field layout as the existing ones: id, name, team 'enemy', maxHp, maxMp, atk, def, mag, res, mov, jump, rangeMin, rangeMax, zoc, skills):
 goblin_shaman ('고블린 주술사'): hp18 mp16 atk3 def2 mag9 res5 mov3 jump1 range 1-1 zoc false skills ['fireball']
 ogre ('오우거'): hp80 mp0 atk14 def8 mag0 res3 mov3 jump1 range 1-1 zoc true skills []
 ash_knight ('잿빛 기사'): hp110 mp0 atk16 def12 mag0 res6 mov3 jump1 range 1-1 zoc true skills []
 ash_lord ('잿빛 군주'): hp140 mp30 atk15 def10 mag12 res10 mov3 jump1 range 1-1 zoc true skills ['fireball']
3) Update `tests/classes.test.js`: the first test now expects 13 classes; add tests: `getClass('mage').skills` equals ['fireball']; `getClass('cleric').skills` equals ['heal']; `getClass('warrior').skills` is an empty array; `getClass('ogre').maxHp === 80`; goblin_shaman is team 'enemy'; ogre, ash_knight, ash_lord have zoc true. Keep the other existing tests (the zoc test about "the other 6 false" must be rewritten to only check the 6 original player classes + goblin, goblin_archer, goblin_shaman have the expected values).
Done when `npm test` passes.
