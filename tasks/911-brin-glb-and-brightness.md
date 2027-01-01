milestone: M32
[외형] 브란도 GLB 모델로 표시하고, GLB 모델 밝기를 다른 캐릭터와 같게 한다
check: test -f src/assets/Brin_rigged.glb && grep -q Brin_rigged src/entities/heroModels.js && grep -q emissiveMap src/entities/heroModels.js && ls dist/assets/Brin_rigged*.glb

1) 먼저 bash 로 파일을 복사한다 (바이너리라 읽지 마라):
`cp /Users/hjapp/homelab_scratch_rig/brin_rigged.glb src/assets/Brin_rigged.glb`

2) `src/entities/heroModels.js` (40줄짜리 파일) 를 카일런+브란 두 명을 지원하게 고친다.
- 표를 만든다. URL 은 반드시 `new URL('리터럴 경로', import.meta.url).href` 형태 (Vite):
  - kailen: '../assets/Kylen_rigged.glb', scale 1.18, height 0.886, headY 0.70
  - bran:   '../assets/Brin_rigged.glb',  scale 1.55, height 0.714, headY 0.52
- `preloadHeroModels()`: 두 파일을 모두 로드하고 같은 Promise 를 돌려준다. 하나가 실패해도 console.warn 후 나머지는 쓴다 (reject 금지).
- `createHeroFigure(charId)`: 표에 없거나 그 모델이 아직 없으면 null. 반환값은 `{ root, j, hips, hipsRest, dims: {}, headTop: height, headY }`.
- 밝기: 메시 material 은 MeshLambertMaterial 대신
  `new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.28 })`
  (코드 캐릭터 src/entities/unitParts.js 의 재질과 같은 발광 0.28). map 은 원래 material 의 map.

`src/entities/unitMesh.js` 와 `src/main.js` 는 이미 연결돼 있으니 고치지 않는다.
