milestone: M32
[외형] 월드맵 파티를 GLB 모델로 바꾸고, 노드 구조물 앞에 세워 가려지지 않게 한다
check: grep -q 'createHeroFigure(' src/map/worldMap.js && test $(grep -c 'PARTY_FRONT_Z' src/map/worldMap.js) -ge 3

`src/map/worldMap.js` 만 고친다. 전체 파일을 읽지 말고 아래 줄 근처만 offset/limit 으로 읽어라.
지난번에는 `createHeroFigure` import(9줄)만 추가되고 실제 호출이 빠졌다. 이번에는 아래 3곳을 모두 고쳐야 한다.

1. 상수 (20~30줄, `PARTY_SPACING` 아래): `const PARTY_FRONT_Z = 1.5; // 노드 구조물에 가리지 않게 앞에 선다` 추가.

2. `buildParty` 함수 (445~480줄):
   - `party.position.set(anchor.position.x, 0, anchor.position.z)` 의 z 를 `anchor.position.z + PARTY_FRONT_Z` 로.
   - 지금은 look 배열을 돌며 `buildFigure(...)` 만 부른다. 각 파티원에 대해 `createHeroFigure(member.charId)` 를 먼저 쓰고, null 이면 `buildFigure(lookForMember(member))` 를 쓴다.
   - look 이 없는 member 는 지금처럼 건너뛴다. party 가 비었을 때 PARTY_LOOKS 로 대신하는 동작도 그대로.
   - 크기는 두 경우 모두 `PARTY_HEIGHT / built.headTop`. 간격은 그대로.
   - `createHeroFigure` 결과의 geometry 는 원본 GLB 와 공유하므로 `disposables` 에 넣지 않는다 (`buildFigure` 결과만 넣는다).

3. `walkTo` 함수 (700~715줄): 도착 위치 `to: target.position.clone()` 의 z 에도 `PARTY_FRONT_Z` 를 더한다.
