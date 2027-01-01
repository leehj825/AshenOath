milestone: M32
[외형] GLB 캐릭터와 적의 크기를 한 곳(heroModels.js 의 scale)에서 맞춘다
check: grep -qF "userData.glb" src/entities/unitMesh.js && grep -qF "PARTY_HEIGHT / 1.05" src/map/worldMap.js && grep -qE "Borin_rigged.glb.*scale: 1\.235" src/entities/heroModels.js && grep -qE "ShieldGuard_rigged.glb.*scale: 1\.75" src/entities/heroModels.js

파일 세 개만 고친다. 전체를 읽지 말고 적힌 줄 근처만 offset/limit 으로 읽어라.

1) `src/entities/heroModels.js` 7~22줄 `HEROES` 표에서 `scale` 값만 바꾼다 (url, height, headY 는 그대로):
- kailen 1.185, bran 1.60, seren 0.97, borin 1.235, kael 1.19, mira 1.10
- goblin 0.94, goblin_archer 1.20, goblin_shaman 0.90, orc 1.57, skeleton 1.00
- necromancer 1.29, shield_guard 1.75, ash_priest 1.40

2) `src/entities/unitMesh.js`: GLB 모델에는 CLASS_SIZES 와 appearance.scale 을 곱하지 않는다.
- 170~185줄의 `if (hero) {` 블록 안에 `group.userData.glb = true;` 를 추가한다.
- 300~304줄의 `baseScale` 식을 아래로 바꾼다:
`const baseScale = (group.userData.glb ? 1 : (CLASS_SIZES[unit.classId] ?? 1) * (ap?.scale ?? 1)) * CONFIG.unitScale;`
GLB 가 아닌 모델(늑대, 오거, 보스)은 지금과 같아야 한다.

3) `src/map/worldMap.js` 465~478줄: 지금은 모두 같은 키가 된다. GLB 모델은 상대 크기를 유지한다.
`const scale = PARTY_HEIGHT / built.headTop;` 와 다음 줄 `built.root.scale.setScalar(scale);` (hero 를 쓰는 첫 번째 반복문만)을 아래로 바꾼다:
`if (hero) built.root.scale.multiplyScalar(PARTY_HEIGHT / 1.05);`
`else built.root.scale.setScalar(PARTY_HEIGHT / built.headTop);`
(createHeroFigure 가 이미 root.scale 에 def.scale 을 넣어 두었다.) fallback 반복문은 고치지 않는다.
