milestone: M15
check: node tools/check_rig.mjs looks warrior && node tools/check_units.mjs warrior goblin
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Goal: the warrior is drawn as a jointed character instead of the old flat model.
1. Create `src/entities/rig/looks.js`: `export const LOOKS = {}` filled with `Object.assign(LOOKS, PARTY_LOOKS)`.
2. Create `src/entities/rig/looksWarrior.js`: `export const PARTY_LOOKS = { warrior }`. A look is `{ idle, attack, colours, dims?, gear(j, D, C) }`. Use `add, box, cone, cylinder, sphere, torus, PAL` from '../unitParts.js'.
   warrior: idle 'idleSword', attack 'slash'; blue armour body 0x2c5aa8, iron legs. Gear: steel helmet with red plume on j.head; breastplate with gold trim and belt on j.torso; steel pauldrons on j.shL/j.shR; red cape on the back (-z) of j.torso; sword in j.wrR (grip at y=-0.06, blade length 0.6 tilted forward, group rotation.x = 1.2, gold crossguard); round/kite shield on j.wrL facing outward with a gold boss.
3. Edit `src/entities/unitMesh.js` createUnitMesh only: `const look = LOOKS[unit.classId];` if look: `const f = buildFigure(look); f.look = look; f.root.scale.setScalar(0.7); group.add(f.root); group.userData.rig = f; group.userData.ranged = look.attack === 'shoot' || look.attack === 'cast';` else use the existing BUILDS path. Keep the team ring and baseScale code for both.
