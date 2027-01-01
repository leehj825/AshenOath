milestone: M32
[외형] 일반 적 8종을 리깅된 GLB 모델로 표시한다
check: test $(ls dist/assets/Goblin_rigged*.glb dist/assets/GoblinArcher_rigged*.glb dist/assets/GoblinShaman_rigged*.glb dist/assets/Orc_rigged*.glb dist/assets/Skeleton_rigged*.glb dist/assets/Necromancer_rigged*.glb dist/assets/ShieldGuard_rigged*.glb dist/assets/AshPriest_rigged*.glb | wc -l) -eq 8 && grep -qF "createHeroFigure(unit.classId)" src/entities/unitMesh.js

1) 먼저 bash 로 파일 여덟 개를 복사한다 (바이너리라 읽지 마라):
`S=/Users/hjapp/homelab_scratch_rig; D=src/assets`
`cp $S/goblin_rigged.glb $D/Goblin_rigged.glb`
`cp $S/goblin_archer_rigged.glb $D/GoblinArcher_rigged.glb`
`cp $S/goblin_shaman_rigged.glb $D/GoblinShaman_rigged.glb`
`cp $S/orc_rigged.glb $D/Orc_rigged.glb`
`cp $S/skeleton_rigged.glb $D/Skeleton_rigged.glb`
`cp $S/necromancer_rigged.glb $D/Necromancer_rigged.glb`
`cp $S/enemy_knight_rigged.glb $D/ShieldGuard_rigged.glb`
`cp $S/enemy_bishop_rigged.glb $D/AshPriest_rigged.glb`

2) `src/entities/heroModels.js` 의 `HEROES` 표에 여덟 줄을 추가한다. URL 은 지금처럼 `new URL('리터럴 경로', import.meta.url).href` 형태 (Vite). 키는 적의 classId 다:
- goblin:        '../assets/Goblin_rigged.glb',       scale 1.07, height 0.918, headY 0.70
- goblin_archer: '../assets/GoblinArcher_rigged.glb', scale 1.37, height 0.717, headY 0.52
- goblin_shaman: '../assets/GoblinShaman_rigged.glb', scale 0.98, height 1.000, headY 0.68
- orc:           '../assets/Orc_rigged.glb',          scale 1.35, height 0.777, headY 0.64
- skeleton:      '../assets/Skeleton_rigged.glb',     scale 0.90, height 1.000, headY 0.80
- necromancer:   '../assets/Necromancer_rigged.glb',  scale 1.35, height 0.869, headY 0.70
- shield_guard:  '../assets/ShieldGuard_rigged.glb',  scale 1.58, height 0.651, headY 0.52
- ash_priest:    '../assets/AshPriest_rigged.glb',    scale 1.24, height 0.785, headY 0.58
파일 첫 줄 주석의 "동료"는 "동료/적"으로 바꾼다.

3) `src/entities/unitMesh.js` 는 170~185줄만 읽어라. 적은 charId 가 없으므로 classId 로 찾아야 한다.
`const hero = createHeroFigure(unit.charId);` 한 줄을 아래로 바꾼다:
`const hero = createHeroFigure(unit.charId) ?? createHeroFigure(unit.classId);`

다른 코드는 고치지 않는다. 늑대, 오거, 보스, 타락한 세렌은 지금 모습 그대로 둔다.
