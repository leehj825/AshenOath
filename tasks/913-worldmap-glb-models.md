milestone: M32
[외형] 월드맵의 파티 표시에서도 카일런/브란을 GLB 모델로 표시한다
check: grep -q createHeroFigure src/map/worldMap.js

`createHeroFigure(charId)` 는 `src/entities/heroModels.js` 에 있다. GLB 가 있으면 `{ root, headTop, ... }`, 없으면 null.

`src/map/worldMap.js` 의 `buildParty` 함수만 고친다 (445~485줄만 읽어라).
- campaign.party 의 각 member 에 대해 `createHeroFigure(member.charId)` 를 먼저 쓰고, null 이면 지금처럼 `buildFigure(lookForMember(member))`.
- look 이 없는 member 는 지금처럼 건너뛴다. party 가 비었을 때 PARTY_LOOKS 로 대신하는 동작도 그대로.
- 크기는 두 경우 모두 지금처럼 `PARTY_HEIGHT / built.headTop` 으로 root.scale 을 정한다. 간격과 위치도 그대로.
