// 프롤로그 대사 데이터: 함락된 왕도 밤, 서약 의식과 보린의 질문 (순수)

export const PROLOGUE = Object.freeze([
  { speaker: '내레이션', text: '함락된 왕도, 잿빛 안개가 성벽을 감싼 밤.' },
  { speaker: '알드릭', text: '마지막 불씨입니다. 함께해 주십시오.' },
  { speaker: '세렌', text: '서약의 의식을 시작하겠습니다.' },
  { speaker: '내레이션', text: '의식 끝에, 가슴에 빈자리가 남았다.' },
]);

export const OATH_CHOICE = Object.freeze({
  prompt: '보린: 왜 우리, 계속 가는 거야?',
  options: Object.freeze([
    {
      label: '동료를 지키는 것',
      reply: Object.freeze([
        { speaker: '알드릭', text: '동료를 지키려면, 가야 합니다.' },
        { speaker: '알드릭', text: '왕좌에서 답을 찾겠습니다.' },
      ]),
    },
    {
      label: '빈 자리를 채우는 것',
      reply: Object.freeze([
        { speaker: '알드릭', text: '가슴의 빈자리를 채우려면, 가야 합니다.' },
        { speaker: '알드릭', text: '잊힌 것을 되찾으리라.' },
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
