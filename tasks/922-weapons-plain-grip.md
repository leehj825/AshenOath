milestone: M32
[외형] 지팡이·창·낫·활·등불·향로를 검처럼 손에 고정해 든다 (손목·팔 보정 제거)
check: ! grep -qE "holdPole|keepUpright|UPRIGHT|POLES" src/entities/heroModels.js && grep -qF "createHeroFigure" src/entities/heroModels.js && cmp -s /Users/hjapp/homelab_scratch_rig/mira_rigged.glb src/assets/Mira_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/enemy_knight_rigged.glb src/assets/ShieldGuard_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/enemy_bishop_rigged.glb src/assets/AshPriest_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/goblin_shaman_rigged.glb src/assets/GoblinShaman_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/necromancer_rigged.glb src/assets/Necromancer_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/ash_lord_rigged.glb src/assets/AshLord_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/goblin_archer_rigged.glb src/assets/GoblinArcher_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/hunter_rigged.glb src/assets/Hunter_rigged.glb

1) bash 로 파일 여덟 개를 복사한다 (바이너리라 읽지 마라):
`cp /Users/hjapp/homelab_scratch_rig/mira_rigged.glb src/assets/Mira_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/enemy_knight_rigged.glb src/assets/ShieldGuard_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/enemy_bishop_rigged.glb src/assets/AshPriest_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/goblin_shaman_rigged.glb src/assets/GoblinShaman_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/necromancer_rigged.glb src/assets/Necromancer_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/ash_lord_rigged.glb src/assets/AshLord_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/goblin_archer_rigged.glb src/assets/GoblinArcher_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/hunter_rigged.glb src/assets/Hunter_rigged.glb`

2) `src/entities/heroModels.js` 만 고친다. 파일 전체를 다시 쓰지 말고 아래 부분만 지운다.

- `const UPRIGHT = [...]` 줄과 그 위 주석 줄, `const POLES = [...]` 줄을 지운다.
- `function keepUpright(...)` 함수 전체를 지운다.
- `function holdPole(...)` 함수 전체와 그 위 주석 줄을 지운다.
- `createHeroFigure` 안의 `for (const name of UPRIGHT) { ... }` 반복문 전체를 지운다.

다른 코드는 고치지 않는다.
