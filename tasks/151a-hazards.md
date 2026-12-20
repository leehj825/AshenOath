milestone: M13
check: node tools/accept2.mjs hazards
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit `src/combat/skills.js` and `src/config.js` only.
Add to CONFIG: `hazard: Object.freeze({ bump: 4, water: 8, brazier: 6, fall: 4 })`.
In `pushTarget`, the returned bonus damage becomes:
- next tile is blocked with type 'water': target does not move there, bonus = hazard.water.
- next tile is blocked with type 'brazier': bonus = hazard.brazier.
- next tile is higher (h greater than current), out of bounds, occupied, or other blocked tile: stop, bonus = hazard.bump.
- next tile is lower: move there and add hazard.fall once.
Push the matching Korean line to state.log (익사 위험 / 화로에 부딪힘 / 낙하).
