milestone: M32
[외형] 세렌, 보린, 카엘, 미라도 리깅된 GLB 모델로 표시한다
check: ls dist/assets/Seren_rigged*.glb dist/assets/Borin_rigged*.glb dist/assets/Kael_rigged*.glb dist/assets/Mira_rigged*.glb && grep -q Mira_rigged src/entities/heroModels.js && grep -qF "hero.look.attack" src/entities/unitMesh.js

1) 먼저 bash 로 파일 네 개를 복사한다 (바이너리라 읽지 마라):
`cp /Users/hjapp/homelab_scratch_rig/seren_rigged.glb src/assets/Seren_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/borin_rigged.glb src/assets/Borin_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/kael_rigged.glb src/assets/Kael_rigged.glb`
`cp /Users/hjapp/homelab_scratch_rig/mira_rigged.glb src/assets/Mira_rigged.glb`

2) `src/entities/heroModels.js` 의 `HEROES` 표에 네 줄을 추가한다. URL 은 지금처럼 `new URL('리터럴 경로', import.meta.url).href` 형태 (Vite):
- seren: '../assets/Seren_rigged.glb', scale 1.08, height 0.967, headY 0.76
- borin: '../assets/Borin_rigged.glb', scale 1.18, height 0.745, headY 0.57
- kael:  '../assets/Kael_rigged.glb',  scale 1.10, height 0.808, headY 0.57
- mira:  '../assets/Mira_rigged.glb',  scale 1.04, height 1.000, headY 0.68
파일 첫 줄 주석의 "카일런/브란"은 "동료"로 바꾼다. 다른 코드는 그대로 둔다.

3) `src/entities/unitMesh.js` 는 170~182줄만 읽어라. hero 분기의 `group.userData.ranged = false;` 한 줄을 아래로 바꾼다 (사제와 마법사는 원거리 동작이어야 한다).
`group.userData.ranged = hero.look.attack === 'shoot' || hero.look.attack === 'cast';`

스토리 컷신, 초상화, 월드맵은 이미 `createHeroFigure` 를 쓰므로 고치지 않는다.
