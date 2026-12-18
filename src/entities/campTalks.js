// 야영 대화 데이터 (pure, no imports) — 14개 대화, zone/minZone 필터링

const NAMES = ['알드릭', '보린', '리라', '미라', '세렌', '카엘'];

export const CAMP_TALKS = [
  { id: 'talk1', minZone: 0, lines: [
    { speaker: '보린', text: '카엘아, 그 돈으로 등불도 안 산다.' },
    { speaker: '카엘', text: '할머니! 나도 한 몫은 있어야지.' },
    { speaker: '보린', text: '돈보다 의리가 먼저다.' },
    { speaker: '카엘', text: '의리로 배 채우나 보지.' },
  ] },
  { id: 'talk2', zone: 1, minZone: 1, lines: [
    { speaker: '리라', text: '숲 위 별은 노래를 기억해.' },
    { speaker: '미라', text: '어머님이 부르던... 그 노래요?' },
    { speaker: '리라', text: '나도 그 노래를 잊었다.' },
    { speaker: '미라', text: '그럼 같이 불러 볼까요, 리라 선배.' },
    { speaker: '리라', text: '...아니, 지금은 못 하겠어.' },
  ] },
  { id: 'talk3', minZone: 1, lines: [
    { speaker: '알드릭', text: '세렌, 서약은 곧 의무입니다.' },
    { speaker: '세렌', text: '예, 대가는 있습니다.' },
    { speaker: '알드릭', text: '그 대가를 모두 아시는가?' },
    { speaker: '세렌', text: '나보다 먼저 아시는 분이 계셨습니다.' },
    { speaker: '알드릭', text: '누구십니까.' },
    { speaker: '세렌', text: '아직은 말할 수 없습니다.' },
  ] },
  { id: 'talk4', zone: 3, minZone: 3, lines: [
    { speaker: '보린', text: '미라, 망치는 세게 두드리지 마라.' },
    { speaker: '미라', text: '선배가 너무 빨라... 당황했어요.' },
    { speaker: '보린', text: '돌은 서서히 녹는다, 마법도 같지.' },
    { speaker: '미라', text: '첫 망치를 잊은 것도 그런 건가요.' },
    { speaker: '보린', text: '첫 망치는 마음에서 녹는 법이다.' },
  ] },
  { id: 'talk5', minZone: 0, lines: [
    { speaker: '카엘', text: '에이, 보린 술 한 모금만!' },
    { speaker: '보린', text: '그건 내 모금이다, 도적놈아.' },
    { speaker: '카엘', text: '공유가 미덕이지 않나?' },
    { speaker: '보린', text: '술은 안 하고, 돈은 한다.' },
  ] },
  { id: 'talk6', minZone: 0, lines: [
    { speaker: '세렌', text: '각자의 빈 자리가 아픈가.' },
    { speaker: '리라', text: '아픔을 모르니 비어 있다.' },
    { speaker: '미라', text: '저도... 뭘 잃었나 모르겠어요.' },
    { speaker: '카엘', text: '나도 모른다, 진짜로.' },
    { speaker: '알드릭', text: '그 빈자리가 서약의 대가다.' },
  ] },
  { id: 'talk7', zone: 1, minZone: 1, lines: [
    { speaker: '리라', text: '가시숲은 어두워도 노래가 있었다.' },
    { speaker: '미라', text: '어머니 노래를... 기억하세요?' },
    { speaker: '리라', text: '소리만 남을 뿐, 가사는 사라졌다.' },
    { speaker: '세렌', text: '노래는 마음 안에 남지.' },
    { speaker: '리라', text: '마음도 안개에 졌다.' },
  ] },
  { id: 'talk8', zone: 2, minZone: 2, lines: [
    { speaker: '미라', text: '오르넬 스승님은... 지하에 있어요.' },
    { speaker: '세렌', text: '유령이 된 지도 오래되셨지.' },
    { speaker: '미라', text: '스승님이 첫 마법을 가르쳐주셨거든요.' },
    { speaker: '리라', text: '잊은 것도 그날의 마법이겠지.' },
    { speaker: '미라', text: '다시 찾아가고 싶습니다.' },
  ] },
  { id: 'talk9', minZone: 2, lines: [
    { speaker: '세렌', text: '서약은 기억을 먹는다.' },
    { speaker: '알드릭', text: '그걸 왜 말하지 않았습니까.' },
    { speaker: '세렌', text: '너무 아플까, 두려웠습니다.' },
    { speaker: '미라', text: '선배... 거짓은 아니었군요.' },
    { speaker: '세렌', text: '진실을 숨긴 것뿐입니다.' },
  ] },
  { id: 'talk10', zone: 3, minZone: 3, lines: [
    { speaker: '보린', text: '첫 망치를 쥐던 날은... 까마득하다.' },
    { speaker: '카엘', text: '할머니가 망치도 잊나 보지.' },
    { speaker: '보린', text: '술 취하면 기억은 더 멀어진다.' },
    { speaker: '리라', text: '아직도 두들기시는구나.' },
    { speaker: '보린', text: '손은 기억한다, 머리는 안.' },
  ] },
  { id: 'talk11', minZone: 0, lines: [
    { speaker: '카엘', text: '나, 뭘 잃었는지 모른다.' },
    { speaker: '미라', text: '아프지 않아요?' },
    { speaker: '카엘', text: '아파야 잃은 거 아는데.' },
    { speaker: '보린', text: '그게 가장 무서운 공복이다.' },
    { speaker: '카엘', text: '그래도 배는 배다, 친구들아.' },
  ] },
  { id: 'talk12', minZone: 1, lines: [
    { speaker: '알드릭', text: '누이 얼굴은... 안개에 가려졌다.' },
    { speaker: '세렌', text: '가장 아픈 빈자리겠지요.' },
    { speaker: '알드릭', text: '그래도 등불은 놓지 않겠습니다.' },
    { speaker: '리라', text: '얼굴을 잊어도, 마음은 남는다.' },
    { speaker: '알드릭', text: '그 말, 믿고 싶군요.' },
  ] },
  { id: 'talk13', zone: 4, minZone: 4, lines: [
    { speaker: '세렌', text: '잿빛 군주 하이른은... 첫 서약자였다.' },
    { speaker: '알드릭', text: '불꽃을 지키려 기억을 태웠군.' },
    { speaker: '미라', text: '그분도, 우리를 지키려 한 걸까요.' },
    { speaker: '카엘', text: '수고하신 건 확실하지.' },
    { speaker: '세렌', text: '선택은 마지막 왕좌에서.' },
  ] },
  { id: 'talk14', minZone: 0, lines: [
    { speaker: '보린', text: '오늘은 그냥, 쉬자.' },
    { speaker: '카엘', text: '그래, 돈도 술도 내일.' },
    { speaker: '리라', text: '별만은 보자.' },
    { speaker: '미라', text: '함께 자면... 덜 외롭습니다.' },
    { speaker: '세렌', text: '서약의 불씨가 꺼지지 않게.' },
    { speaker: '알드릭', text: '모두, 잘 주무르십시오.' },
  ] },
];

export function pickCampTalk(rng, zoneIndex) {
  const r = rng || Math.random;
  if (zoneIndex != null) {
    const exact = CAMP_TALKS.filter((t) => t.zone === zoneIndex);
    const pool = exact.length ? exact : CAMP_TALKS.filter((t) => (t.minZone ?? 0) <= zoneIndex);
    if (pool.length) return pool[Math.floor(r() * pool.length)] ?? pool[0];
  }
  let index = Math.floor(r() * CAMP_TALKS.length);
  if (index > CAMP_TALKS.length - 1) index = CAMP_TALKS.length - 1;
  return CAMP_TALKS[index];
}

export default CAMP_TALKS;

export { NAMES };
