// 프롤로그 대사 데이터: 함락된 왕도 밤, 서약 의식과 보린의 질문 (순수)

export const PROLOGUE = Object.freeze([
  { speaker: '내레이션', text: '왕도가 무너진 밤. 하늘에서 재가 눈처럼 내렸다.' },
  { speaker: '내레이션', text: '열일곱 견습 기사 카일런은 성벽 위에서 떨고 있었다.' },
  { speaker: '카일런', text: '다들 도망쳤어요. 저도... 도망쳐도 되죠?' },
  { speaker: '브란', text: '도망쳐도 된다. 부끄러운 건 돌아보지 않는 거다.' },
  { speaker: '카일런', text: '스승님은 무섭지 않으세요?' },
  { speaker: '브란', text: '무섭지. 사십 년을 기사로 살아도 매번 무섭다.' },
  { speaker: '브란', text: '근데 말이다, 뒤에 누가 있는지 보면 발이 움직이더라.' },
  { speaker: '내레이션', text: '성당 지하에서 작은 불꽃이 흔들렸다. 마지막 서약의 불씨.' },
  { speaker: '세렌', text: '서약을 맺으면 가장 소중한 기억 하나를 잃어요.' },
  { speaker: '세렌', text: '그래도... 하실 건가요?' },
  { speaker: '카일런', text: '...할게요. 이제 남은 사람이 없으니까요.' },
  { speaker: '내레이션', text: '불씨가 가슴에 스며들자, 무언가가 빠져나갔다.' },
  { speaker: '카일런', text: '어... 뭘 잃었는지도 모르겠어요. 이상하게 시리네요.' },
  { speaker: '브란', text: '그게 서약이다. 가자, 꼬마 기사. 이제 불씨는 네 몫이다.' },
]);

export const OATH_CHOICE = Object.freeze({
  prompt: '브란: 길이 멀다. 넌 왜 가려는 거냐?',
  options: Object.freeze([
    {
      label: '아직 지킬 사람이 있어서',
      reply: Object.freeze([
        { speaker: '카일런', text: '스승님이랑 세렌 님이 아직 여기 있잖아요.' },
        { speaker: '브란', text: '허허, 그 마음 잊지 마라.' },
      ]),
    },
    {
      label: '잃어버린 걸 찾고 싶어서',
      reply: Object.freeze([
        { speaker: '카일런', text: '비어 버린 이 자리, 꼭 채우고 싶어요.' },
        { speaker: '브란', text: '좋다. 찾다 보면 길도 찾게 되지.' },
      ]),
    },
    {
      label: '무서워도 멈추기 싫어서',
      reply: Object.freeze([
        { speaker: '카일런', text: '무서운데요... 멈추면 더 무서울 것 같아요.' },
        { speaker: '브란', text: '그게 기사의 시작이다.' },
      ]),
    },
  ]),
});

export default PROLOGUE;
