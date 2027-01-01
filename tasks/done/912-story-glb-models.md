milestone: M32
[외형] 스토리 컷신과 대사 초상화에서도 카일런/브란을 GLB 모델로 표시한다
check: grep -q createHeroFigure src/core/cutscene.js && grep -q createHeroFigure src/ui/portraitRenderer.js

`createHeroFigure(charId)` 는 `src/entities/heroModels.js` 에 있다. GLB 가 있으면 `{ root, j, hips, hipsRest, dims, headTop, headY }`, 없으면 null.
root 에는 기본 scale 이 이미 들어 있다.

1) `src/core/cutscene.js` — `doSet` 함수만 고친다 (80~95줄만 읽어라).
- `const hero = createHeroFigure(charId);`
- hero 가 있으면 `f = hero` (root.scale 은 바꾸지 않는다). 없으면 지금처럼 buildFigure(lk) 후 scale 0.7.
- group, heroes.set 은 그대로.

2) `src/ui/portraitRenderer.js` — `renderPortrait` 와 `renderFullBody` 만 고친다.
- 둘 다 `const hero = createHeroFigure(charId);` 후 `const f = hero ?? buildFigure(look);`
- hero 면 `f.root.scale.setScalar(1)` (모델 원본 단위로 찍는다).
- renderPortrait: headY 는 hero 면 `hero.headY`, 아니면 지금 계산식 (hero 는 dims 가 비어 있다).
- renderFullBody: `f.headTop` 을 그대로 쓰면 된다.
- GLB 의 geometry/texture 는 원본과 공유하므로, hero 인 경우 disposeFigure 를 호출하지 않는다.
