// 스토리 대사 데이터 (내레이션·6인, 순수)

import { EPILOGUE } from '../story/endings.js';
import { visibleLines } from '../story/conditions.js';

export const STORY = Object.freeze({
  intro: [
    { speaker: '내레이션', text: '안개가 덮인 날, 마을은 잿빛으로 물들었습니다.' },
    { speaker: '카일런', text: '이상하게 가슴이 시리네요. 뭔가를 잃었어요.' },
    { speaker: '브란', text: '무서워도 발이 움직이면 기사다. 가자.' },
    { speaker: '내레이션', text: '브란 곁에서 카일런은 불씨를 맡았습니다.' },
    { speaker: '카일런', text: '해볼게요. 한 걸음씩.' },
  ],
  zoneIntro: [
    [
      { speaker: '내레이션', text: '잿들판. 먼지 속에서 발자국만 남아 있다.' },
      { speaker: '브란', text: '숨 쉬고, 한 발만 내딛어라.' },
    ],
    [
      { speaker: '내레이션', text: '가시숲. 키 큰 가시가 길을 막고 있다.' },
      { speaker: '카엘', text: '여긴 내 앞마당이야. 따라와!' },
    ],
    [
      { speaker: '내레이션', text: '지하묘지. 차가운 돌방마다 이름이 새겨져 있다.' },
      { speaker: '미라', text: '스, 스승님이 여기 계실지도 몰라요.' },
    ],
    [
      { speaker: '내레이션', text: '불씨 요새. 검은 연기 기둥이 하늘로 솟는다.' },
      { speaker: '보린', text: '저 연기... 우리 집 대장간이다.' },
    ],
    [
      { speaker: '내레이션', text: '잿빛 왕좌. 끝내 도착한 마지막 장소이다.' },
      { speaker: '카일런', text: '여기까지 같이 와 줘서 고마워요.' },
    ],
  ],
  bossIntro: [
    [{ speaker: '내레이션', text: '안개에 삼켜진 마을 사람이 오거가 되어 일어났다.' }],
    [{ speaker: '내레이션', text: '안개에 잠긴 병사가 오거의 형상을 하고 일어섰다.' }],
    [{ speaker: '내레이션', text: '묘지에서 깨어난 오거, 눈에는 그리움이 남아 있다.' }],
    [{ speaker: '내레이션', text: '잿빛 기사 카스파르. 브란의 옛 동료였다.' }],
    [{ speaker: '내레이션', text: '잿빛 군주 하이른. 지친 왕이 왕좌에 앉아 있다.' }],
  ],
  ending: [
    { speaker: '내레이션', text: '잿빛 왕좌가 조용히 무너졌다.' },
    { speaker: '카일런', text: '사람을 만나며, 겁이 조금 줄었어요.' },
    { speaker: '세렌', text: '서약의 대가도, 함께라면 두렵지 않아요.' },
    { speaker: '미라', text: '스승님 대신, 친구들이 곁에 있어요.' },
    { speaker: '보린', text: '동생 하나에 친구 몇이 늘었구먼!' },
    { speaker: '내레이션', text: '유적 아래, 무한 회랑이 열린다.' },
  ],
  defeat: [
    { speaker: '내레이션', text: '불씨를 든 손이 바닥에 떨어졌다.' },
    { speaker: '카일런', text: '아직... 아직 못 갔는데...' },
    { speaker: '내레이션', text: '그러나 불씨는 꺼지지 않았다. 다시 일어설 시간은 남아 있었다.' },
  ],
});

export function getZoneIntro(zoneIndex) {
  return STORY.zoneIntro[zoneIndex] ?? [];
}

export function getBossIntro(zoneIndex) {
  return STORY.bossIntro[zoneIndex] ?? [];
}

// 선택한 결말의 후일담. 세렌의 운명·카엘의 귀환에 따라 줄이 달라진다.
export function getEnding(campaign, choice = 'relight') {
  return visibleLines(EPILOGUE[choice] ?? EPILOGUE.relight, campaign);
}

export default STORY;
