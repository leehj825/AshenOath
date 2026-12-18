// 스토리 대사 데이터 (내레이션·6인, 순수)

export const STORY = Object.freeze({
  intro: [
    { speaker: '내레이션', text: '세상은 잿빛으로 물들었습니다.' },
    { speaker: '알드릭', text: '우리는 마지막 불씨를 지킵니다.' },
    { speaker: '세렌', text: '약속합시다. 길을 잃지 않겠습니다.' },
    { speaker: '보린', text: '동료들을 저버리지 않겠습니다.' },
    { speaker: '내레이션', text: '그들이 잿빛 서약을 맺습니다.' },
  ],
  zoneIntro: [
    [
      { speaker: '내레이션', text: '잿들판에 도착했습니다.' },
      { speaker: '리라', text: '잿들판은 적으로 가득합니다.' },
    ],
    [
      { speaker: '내레이션', text: '가시숲으로 들어갑니다.' },
      { speaker: '카엘', text: '가시숲은 시야가 가립니다.' },
    ],
    [
      { speaker: '내레이션', text: '가라앉은 지하묘지입니다.' },
      { speaker: '미라', text: '가라앉은 지하묘지는 차갑습니다.' },
    ],
    [
      { speaker: '내레이션', text: '불씨 요새가 보입니다.' },
      { speaker: '보린', text: '불씨 요새를 지켜야 합니다.' },
    ],
    [
      { speaker: '내레이션', text: '잿빛 왕좌가 나타났습니다.' },
      { speaker: '알드릭', text: '잿빛 왕좌에서 마지막 전투입니다.' },
    ],
  ],
  bossIntro: [
    [{ speaker: '내레이션', text: '오거가 모습을 드러냅니다.' }],
    [{ speaker: '내레이션', text: '오거가 우리 앞에 선다.' }],
    [{ speaker: '내레이션', text: '오거가 문 앞에서 기다린다.' }],
    [{ speaker: '내레이션', text: '잿빛 기사가 다가온다.' }],
    [{ speaker: '내레이션', text: '잿빛 군주가 왕좌에 앉았다.' }],
  ],
  ending: [
    { speaker: '내레이션', text: '잿빛 왕좌를 무너뜨렸습니다.' },
    { speaker: '알드릭', text: '우리는 서약을 지켰습니다.' },
    { speaker: '세렌', text: '이제 평화가 올 것입니다.' },
    { speaker: '미라', text: '새로운 아침이 밝습니다.' },
    { speaker: '보린', text: '우리에게 기적이 찾아왔다.' },
    { speaker: '내레이션', text: '유적 아래 회랑이 열립니다.' },
  ],
  defeat: [
    { speaker: '내레이션', text: '불씨가 꺼졌습니다.' },
    { speaker: '내레이션', text: '잿빛이 세상을 뒤덮습니다.' },
  ],
});

export function getZoneIntro(zoneIndex) {
  return STORY.zoneIntro[zoneIndex] ?? [];
}

export function getBossIntro(zoneIndex) {
  return STORY.bossIntro[zoneIndex] ?? [];
}

export default STORY;
