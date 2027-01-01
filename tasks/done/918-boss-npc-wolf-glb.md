milestone: M32
[외형] 보스, 타락한 세렌, 피난민 소년, 사냥꾼, 늑대를 리깅된 GLB 모델로 표시한다
check: test $(ls dist/assets/Ogre_rigged*.glb dist/assets/Kaspar_rigged*.glb dist/assets/AshLord_rigged*.glb dist/assets/FallenSeren_rigged*.glb dist/assets/Refugee_rigged*.glb dist/assets/Hunter_rigged*.glb dist/assets/Wolf_rigged*.glb | wc -l) -eq 7 && grep -qF "createWolfModel()" src/entities/unitMesh.js && grep -qF "makeWolfPose" src/entities/rig/wolfRig.js && grep -qF "LOOKS.cleric" src/entities/unitMesh.js && grep -qF "modelId" src/entities/unitMesh.js && grep -qF "modelId: 'hunter'" src/main.js && ! grep -qF "classId: 'refugee', scale: 0.75" src/main.js

큰 파일은 전체를 읽지 말고 적힌 줄 근처만 offset/limit 으로 읽어라.

1) bash 로 파일 일곱 개를 복사한다 (바이너리라 읽지 마라):
`S=/Users/hjapp/homelab_scratch_rig; D=src/assets`
`cp $S/ogre_rigged.glb $D/Ogre_rigged.glb`
`cp $S/kaspar_rigged.glb $D/Kaspar_rigged.glb`
`cp $S/ash_lord_rigged.glb $D/AshLord_rigged.glb`
`cp $S/fallen_seren_rigged.glb $D/FallenSeren_rigged.glb`
`cp $S/boy_rigged.glb $D/Refugee_rigged.glb`
`cp $S/hunter_rigged.glb $D/Hunter_rigged.glb`
`cp $S/wolf_rigged.glb $D/Wolf_rigged.glb`

2) `src/entities/rig/wolfRig.js`: `buildWolf` 안의 `function pose(name, t) {...}` 를 파일 최상위의 `export function makeWolfPose(root, parts) { return function pose(name, t) {...}; }` 로 옮긴다. 동작 내용은 한 글자도 바꾸지 않는다. `buildWolf` 는 `pose: makeWolfPose(root, parts)` 를 돌려준다. `const CLIPS` 는 `export const CLIPS` 로 바꾼다.

3) `src/entities/heroModels.js`:
- `HEROES` 표에 여섯 줄을 추가한다 (URL 은 지금처럼 `new URL('리터럴 경로', import.meta.url).href`):
  - ogre:         '../assets/Ogre_rigged.glb',        scale 2.70, height 0.673, headY 0.58, tint 0xd6bcd0
  - ash_knight:   '../assets/Kaspar_rigged.glb',      scale 1.90, height 0.756, headY 0.65, glow 0.45
  - ash_lord:     '../assets/AshLord_rigged.glb',     scale 1.90, height 1.000, headY 0.68
  - fallen_seren: '../assets/FallenSeren_rigged.glb', scale 0.97, height 0.975, headY 0.76
  - refugee:      '../assets/Refugee_rigged.glb',     scale 1.05, height 0.760, headY 0.62
  - hunter:       '../assets/Hunter_rigged.glb',      scale 1.56, height 0.674, headY 0.58
- 재질 변환(`toStandard`)을 파일 최상위 함수 `toStandard(m, def)` 로 옮긴다. `color` 와 `emissive` 는 `def.tint ?? 0xffffff`, `emissiveIntensity` 는 `def.glow ?? 0.28` 을 쓴다.
- 늑대는 뼈 구성이 달라 `HEROES` 에 넣지 않는다. `const WOLF_URL = new URL('../assets/Wolf_rigged.glb', import.meta.url).href;` 와 `let wolfGltf = null;` 을 두고, `preloadHeroModels` 의 Promise.all 에서 함께 로드한다 (실패하면 console.warn 후 resolve).
- `export function createWolfModel()` 추가: `wolfGltf` 가 없으면 null. 있으면 `const root = clone(wolfGltf.scene);`, 뼈 이름 `['body','chest','head','jaw','tail','legFL','legFR','legBL','legBR']` 을 `root.getObjectByName` 으로 찾아 `parts` 에 담고, 각 뼈에 `userData.rest = { px, py, pz, rx: 0, ry: 0, rz: 0 }` (px,py,pz 는 뼈의 position) 를 넣는다. 메시는 위의 재질 변환(def 는 `{}`)과 `frustumCulled = false` 를 적용한다. `{ root, parts, clips: CLIPS, pose: makeWolfPose(root, parts) }` 를 돌려준다 (`./rig/wolfRig.js` 에서 import).

4) `src/entities/unitMesh.js` 165~195줄:
- 늑대 분기: `const w = createWolfModel() ?? buildWolf();` 로 만들고, GLB 일 때는 `w.root.scale.setScalar(1)`, 절차 생성일 때는 지금처럼 0.9. `group.userData.glb` 는 늑대에는 넣지 않는다.
- `const hero = ...` 줄: `createHeroFigure(unit.charId) ?? createHeroFigure(unit.modelId ?? unit.classId)`
- `hero.look = ...` 줄 끝에 `?? LOOKS.cleric` 을 붙인다 (`fallen_seren` 은 LOOKS 에 없어서 없으면 오류가 난다). 아래쪽의 기존 `fallen_seren` 분기는 GLB 로드 실패용으로 그대로 둔다.

5) `src/main.js` 183~205줄:
- `'피난민 소년': { classId: 'refugee', scale: 0.75 }` 에서 `scale: 0.75` 를 지운다.
- `'사냥꾼': { classId: 'archer' }` → `'사냥꾼': { classId: 'archer', modelId: 'hunter' }`
- `spawnActor` 에서 NPC unit 객체를 만들 때 `modelId: npc.modelId` 를 함께 넣는다.

다른 코드는 고치지 않는다. 오르넬은 지금 모습 그대로 둔다.
