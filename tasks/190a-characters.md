milestone: M17
check: node tools/accept5.mjs characters
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Create ONLY `src/entities/characters.js`. Export `PROTAGONIST = 'kailen'` and frozen `CHARACTERS` keyed by id; each entry { id, name, role, traitId, joinZone, startJob, appearance:{skin,hair,accent,scale} } (numbers are hex ints / float):
- kailen 카일런, role '주인공', traitId 'heir', joinZone 0, startJob 'warrior', skin 0xe0b894, hair 0x4a3020, accent 0xc0392b, scale 1.0
- bran 브란, '노기사 멘토', 'tough', 0, 'warrior', 0xd8a880, 0xb8b8b8, 0x7f8c8d, 1.08
- seren 세렌, '성직자', 'mercy', 0, 'cleric', 0xf0d0b8, 0xf2e6c8, 0xf1c40f, 0.95
- borin 보린, '드워프 방패', 'terrain', 1, 'guardian', 0xc89070, 0x8a4a1a, 0x2e86c1, 0.88
- kael 카엘, '떠돌이 도적', 'plunder', 1, 'rogue', 0xb88860, 0x1c1c24, 0x27ae60, 0.97
- mira 미라, '마법사', 'chantRange', 2, 'mage', 0xf2d8c4, 0x7b3fa0, 0x8e44ad, 0.93
Pure data, no imports.
