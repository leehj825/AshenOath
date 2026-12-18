// 프롤로그 대사 데이터: 함락된 왕도 밤, 서약 의식과 보린의 질문 (순수)

export const PROLOGUE = Object.freeze([
  { speaker: '내레이션', text: '함락된 왕도의 밤. 잿빛 안개가 무너진 성벽을 감쌌다.' },
  { speaker: '알드릭', text: '(손바닥에 등불을 올리며) 마지막 불씨입니다. 함께해 주십시오.' },
  { speaker: '보린', text: '하하! 불씨 하나로 왕도를? 됐어, 내가 망치로 지킬라!' },
  { speaker: '리라', text: '안개는 깊다. 서둘러라.' },
  { speaker: '미라', text: '왕도... 정말, 정말 무너졌구나.' },
  { speaker: '세렌', text: '서약의 의식을 시작하겠습니다. 마음만 비우시면 됩니다.' },
  { speaker: '세렌', text: '(온유하게) 서약은 그저, 서로를 향한 가벼운 맹세일 뿐입니다.' },
  { speaker: '보린', text: '가볍단 말이야! 나부터, 첫 망치처럼!' },
  { speaker: '알드릭', text: '(고개를 숙여) 동료를, 이 불씨를 저버리지 않겠습니다.' },
  { speaker: '보린', text: '여긴 보린! 망치 들고 올 테니까!' },
  { speaker: '리라', text: '가시숲의 이름을, 잊지 않겠다.' },
  { speaker: '미라', text: '마법... 제 마법을 지키겠다고!' },
  { speaker: '세렌', text: '서약을 기억하는 이는, 끝까지 함께하겠습니다.' },
  { speaker: '카엘', text: '하~ 나야? 돈 되면 나한테 좀... 됐어, 같이 가자고!' },
  { speaker: '내레이션', text: '불꽃이 여섯 개의 영혼을 조용히 집어삼켰다.' },
  { speaker: '내레이션', text: '의식이 끝나자, 각자의 가슴에 빈자리가 남았다.' },
  { speaker: '알드릭', text: '(가슴에 손을 대며)... 뭔가, 허전합니다.' },
  { speaker: '카엘', text: '허전? 하하, 배고픈 거 아니야?' },
  { speaker: '미라', text: '아... 혹시, 내가 뭣을 잊은 거야?' },
  { speaker: '세렌', text: '(고개를 숙이며) 그건, 곧 알게 되실 것입니다.' },
  { speaker: '리라', text: '안개가 왕좌를 향한다.' },
  { speaker: '보린', text: '됐어, 이 밤은 길다. 왕궁으로 갈 거냐?' },
  { speaker: '리라', text: '왕좌가 보인다. 잿빛으로.' },
  { speaker: '알드릭', text: '(부릅뜨며) 왕궁, 왕좌의 방으로 가겠습니다.' },
]);

export const OATH_CHOICE = Object.freeze({
  prompt: '보린: (술 냄새가 풍기며) 왜 우리, 계속 가는 거야?',
  options: Object.freeze([
    {
      label: '동료를 지키는 것',
      reply: Object.freeze([
        { speaker: '알드릭', text: '동료와 이 불씨를 지키려면, 가야 합니다.' },
        { speaker: '알드릭', text: '왕좌에서, 답을 찾겠습니다.' },
      ]),
    },
    {
      label: '빈 자리를 채우는 것',
      reply: Object.freeze([
        { speaker: '알드릭', text: '가슴의 빈 자리를 채우려면, 가야 합니다.' },
        { speaker: '알드릭', text: '잊힌 것을, 되찾으리라.' },
      ]),
    },
    {
      label: '불씨를 꺼뜨리지 않기',
      reply: Object.freeze([
        { speaker: '알드릭', text: '안개가 왕국을 삼키더라도, 이 불씨는 꺼지지 않습니다.' },
        { speaker: '알드릭', text: '그래서, 멈출 수 없습니다.' },
      ]),
    },
  ]),
});

export default PROLOGUE;
