// 야영 대화 데이터 (pure, no imports)

const NAMES = ['알드릭', '보린', '리라', '미라', '세렌', '카엘'];

export const CAMP_TALKS = [
  {
    id: 'talk1',
    lines: [
      { speaker: '알드릭', text: '횃불 불씨가 꺼져 가는 것 같다.' },
      { speaker: '세렌', text: '다시 피우지 않으면 밤이 위험합니다.' },
      { speaker: '보린', text: '불을 아끼며 쉬어야 한다.' },
    ],
  },
  {
    id: 'talk2',
    lines: [
      { speaker: '보린', text: '드워프 고향은 깊은 돌굴이었습니다.' },
      { speaker: '리라', text: '그곳은 어땠나요, 보린?' },
      { speaker: '알드릭', text: '강한 돌의 민족이었겠지.' },
    ],
  },
  {
    id: 'talk3',
    lines: [
      { speaker: '미라', text: '처음 영창할 때 너무 무서웠습니다.' },
      { speaker: '카엘', text: '그것도 익숙해지는 법이지.' },
      { speaker: '세렌', text: '서서히 배운 덕분입니다.' },
    ],
  },
  {
    id: 'talk4',
    lines: [
      { speaker: '리라', text: '숲 위 별이 예뻤습니다.' },
      { speaker: '카엘', text: '밤하늘은 맑더군요.' },
      { speaker: '미라', text: '별을 보며 힘을 얻었습니다.' },
    ],
  },
  {
    id: 'talk5',
    lines: [
      { speaker: '세렌', text: '부상자를 치료하겠습니다.' },
      { speaker: '알드릭', text: '고마워, 세렌.' },
      { speaker: '카엘', text: '그림자에도 힘을 줍니다.' },
    ],
  },
  {
    id: 'talk6',
    lines: [
      { speaker: '카엘', text: '훔친 빵을 나눠 먹읍시다.' },
      { speaker: '보린', text: '정직한 빵이 아니군.' },
      { speaker: '리라', text: '맛있는 건 진리입니다.' },
    ],
  },
];

export function pickCampTalk(rng) {
  const r = rng || Math.random;
  let index = Math.floor(r() * CAMP_TALKS.length);
  if (index > CAMP_TALKS.length - 1) index = CAMP_TALKS.length - 1;
  return CAMP_TALKS[index];
}

export default CAMP_TALKS;

export { NAMES };
