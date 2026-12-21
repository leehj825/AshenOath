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

export function getEnding(flags) {
  const fate = flags?.seren_fate;
  if (fate === 'slain') {
    return [
      { speaker: '내레이션', text: '잿빛 왕좌는 무너졌다.' },
      { speaker: '카일런', text: '세렌은 떠났다. 남은 것은 나뿐이다.' },
      { speaker: '보린', text: '불씨는 혼자 짊어지련다.' },
      { speaker: '미라', text: '혼자라도 길을 가라.' },
      { speaker: '내레이션', text: '잿은 오직 카일런의 등에만 남았다.' },
    ];
  }
  if (fate === 'spared') {
    return [
      { speaker: '내레이션', text: '잿빛 왕좌는 무너졌다.' },
      { speaker: '세렌', text: '함께 가자.' },
      { speaker: '카일런', text: '당신과 함께라면 무서울 게 없다.' },
      { speaker: '보린', text: '불씨는 둘이 지키겠다.' },
      { speaker: '미라', text: '새 아침은 함께 맞는다.' },
      { speaker: '내레이션', text: '잿은 둘의 발밑에서 걷혔다.' },
    ];
  }
  return [
    { speaker: '내레이션', text: '잿빛 왕좌는 무너졌다.' },
    { speaker: '카일런', text: '서약은 지켰다.' },
    { speaker: '보린', text: '불씨가 살아있다.' },
    { speaker: '미라', text: '새로운 아침이 온다.' },
    { speaker: '내레이션', text: '회랑이 열렸다.' },
  ];
}

export default STORY;
