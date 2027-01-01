milestone: M32
[외형] 카일런을 리깅된 GLB 모델로 표시한다
check: grep -q preloadHeroModels src/main.js && grep -q createHeroFigure src/entities/unitMesh.js && ls dist/assets/*.glb

`src/assets/Kylen_rigged.glb` 는 이미 있다. 읽거나 고치지 마라(바이너리).
구조: 관절 노드 이름이 게임 리그와 같다(hips, torso, head, shL, elL, wrL ... src/entities/rig/rig.js 의 BONES). 스킨 메시 `body`, 손에 붙은 `sword`, `shield`. 발바닥이 y=0, 키 약 0.886, 정면 +z.

1) 새 파일 `src/entities/heroModels.js` (60줄 이하)
- `GLTFLoader` 는 'three/examples/jsm/loaders/GLTFLoader.js', `clone` 은 'three/examples/jsm/utils/SkeletonUtils.js' 에서 import (스킨 메시는 반드시 이 clone 을 쓴다).
- URL: `new URL('../assets/Kylen_rigged.glb', import.meta.url).href`
- `export function preloadHeroModels()`: 한 번만 로드하고 같은 Promise 를 돌려준다. 실패하면 console.warn 후 resolve (reject 금지).
- `export function createHeroFigure(charId)`: charId 가 'kailen' 이 아니거나 아직 로드 전이면 null. 아니면 `{ root, j, hips, hipsRest, dims }` 를 돌려준다.
  - root = clone(gltf.scene), `root.scale.setScalar(1.18)`
  - j = BONES 이름별 `root.getObjectByName(name)`, hips = j.hips, hipsRest = hips.position.y, dims = {}
  - root 의 모든 메시: `frustumCulled = false`, material 은 `new THREE.MeshLambertMaterial({ map: 원래.map })` 로 교체.

2) `src/entities/unitMesh.js` 의 `createUnitMesh` (162~300줄만 읽어라)
- `ash_wolf` 분기 다음, `look` 분기보다 먼저: `const hero = createHeroFigure(unit.charId);`
- hero 가 있으면 `hero.look = lookForMember(unit) ?? LOOKS[unit.classId]`, `group.add(hero.root)`, `group.userData.rig = hero`, `group.userData.ranged = false`.
  이 경우 코드 캐릭터용 장식(branch 망토, 카일런 목도리/등롱, jobId 장식)은 붙이지 않는다.
- hero 가 null 이면 지금 동작 그대로. 팀 링, readyRing, 크기 계산은 두 경우 모두 그대로.

3) `src/main.js`
- `preloadHeroModels` 를 import 하고, 파일 끝의 `playTitleMusic();` 바로 앞에서 `preloadHeroModels();` 를 한 번 호출한다. main.js 는 그 두 곳만 고친다.

로드 전이거나 테스트(node) 환경에서는 기존 코드 캐릭터가 나와야 하므로 기존 테스트는 그대로 통과해야 한다.
