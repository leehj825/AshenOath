// 야영 대화 데이터 (pure, no imports) — 14개 대화, zone/minZone 필터링
// needs: [charIds]가 있으면 그 인물이 파티에 있어야 eligible

const NAMES = ['카일런', '브란', '세렌', '보린', '카엘', '미라'];

export const CAMP_TALKS = [
  { id: 'talk1', minZone: 0, lines: [
    { speaker: '보린', text: '새벽이슬에 등불은 금세 꺼진다.' },
    { speaker: '카엘', text: '그러니 빨리 가야지, 형들아.' },
    { speaker: '세렌', text: '서약은 서두를수록 무겁다.' },
    { speaker: '카일런', text: '두 분 다, 오늘도 수고하셨다.' },
    { speaker: '미라', text: '그럼 진흙길은 같이 걸어요.' },
  ] },
  { id: 'talk2', zone: 1, minZone: 1, needs: ['seren'], lines: [
    { speaker: '세렌', text: '서약은 곧 의무입니다.' },
    { speaker: '카일런', text: '대가는 무엇입니까, 세렌.' },
    { speaker: '세렌', text: '그 대가를 모두 아시는가.' },
    { speaker: '세렌', text: '나보다 먼저 아신 분이 계셨죠.' },
    { speaker: '카일런', text: '누구십니까.' },
    { speaker: '세렌', text: '아직은... 말할 수 없습니다.' },
  ] },
  { id: 'talk3', zone: 1, needs: ['bran'], lines: [
    { speaker: '브란', text: '카일런, 이 망치를 이어받아라.' },
    { speaker: '카일런', text: '선배가... 떠나시는 건가.' },
    { speaker: '브란', text: '노기사의 길은 여기까지다.' },
    { speaker: '보린', text: '브란 형제, 같이 가자.' },
    { speaker: '브란', text: '자네는 나보다 강할 자네다.' },
    { speaker: '카일런', text: '같이 갑니다, 브란 선배.' },
  ] },
  { id: 'talk4', zone: 1, minZone: 1, lines: [
    { speaker: '세렌', text: '각자의 빈 자리가 아픈가.' },
    { speaker: '카엘', text: '아픔을 모르니 비어 있다.' },
    { speaker: '미라', text: '저도... 뭘 잃었나 모르겠어요.' },
    { speaker: '카엘', text: '나도 모른다, 진짜로.' },
    { speaker: '카일런', text: '그 빈자리가 서약의 대가다.' },
  ] },
  { id: 'talk5', minZone: 0, lines: [
    { speaker: '카엘', text: '에이, 보린 술 한 모금만!' },
    { speaker: '보린', text: '그건 내 모금이다, 도적놈아.' },
    { speaker: '카엘', text: '공유가 미덕이지 않나?' },
    { speaker: '보린', text: '술은 안 하고, 돈은 한다.' },
  ] },
  { id: 'talk6', minZone: 0, lines: [
    { speaker: '미라', text: '가시숲은 어두워도 별이 빛났다.' },
    { speaker: '카일런', text: '어머니가 부르던 그 별이요?' },
    { speaker: '미라', text: '가사는 사라졌지만 소리는 남죠.' },
    { speaker: '카일런', text: '그럼... 같이 불러볼까.' },
    { speaker: '미라', text: '아니, 지금은 못 하겠어요.' },
  ] },
  { id: 'talk7', zone: 2, minZone: 2, needs: ['seren'], lines: [
    { speaker: '세렌', text: '서약은 기억을 먹습니다.' },
    { speaker: '카일런', text: '그걸 왜 말하지 않았습니까.' },
    { speaker: '세렌', text: '너무 아플까, 두려웠습니다.' },
    { speaker: '미라', text: '선배... 거짓은 아니었군요.' },
    { speaker: '세렌', text: '진실을 숨긴 것뿐입니다.' },
  ] },
  { id: 'talk8', zone: 2, minZone: 2, lines: [
    { speaker: '미라', text: '오르넬 스승님은... 지하에 있어요.' },
    { speaker: '세렌', text: '유령이 된 지도 오래되셨지.' },
    { speaker: '미라', text: '스승님이 첫 마법을 가르쳐주셨거든요.' },
    { speaker: '카엘', text: '잊은 것도 그날의 마법이겠지.' },
    { speaker: '미라', text: '다시 찾아가고 싶습니다.' },
  ] },
  { id: 'talk9', zone: 3, minZone: 3, lines: [
    { speaker: '보린', text: '첫 망치를 쥐던 날은... 까마득하다.' },
    { speaker: '카엘', text: '보린 언니가 망치도 잊나 보지.' },
    { speaker: '보린', text: '술 취하면 기억은 더 멀어진다.' },
    { speaker: '카일런', text: '아직도 두들기시는구나.' },
    { speaker: '보린', text: '손은 기억한다, 머리는 안.' },
  ] },
  { id: 'talk10', minZone: 2, lines: [
    { speaker: '카일런', text: '카엘, 뭘 잃었는지 모른다고.' },
    { speaker: '미라', text: '아프지 않아요?' },
    { speaker: '카엘', text: '아파야 잃은 거 아는데.' },
    { speaker: '보린', text: '그게 가장 무서운 공복이다.' },
    { speaker: '카엘', text: '그래도 배는 배다, 형들아.' },
  ] },
  { id: 'talk11', minZone: 1, lines: [
    { speaker: '카일런', text: '세렌, 등불은 왜 그렇게 아끼나.' },
    { speaker: '세렌', text: '기억은 불꽃처럼 꺼지거든.' },
    { speaker: '카일런', text: '나의 얼굴은... 가려지지 않았나.' },
    { speaker: '세렌', text: '가장 아픈 빈자리겠지요.' },
    { speaker: '카일런', text: '그래도 등불은 놓지 않겠습니다.' },
  ] },
  { id: 'talk12', zone: 3, minZone: 3, lines: [
    { speaker: '카엘', text: '잿빛 군주 하이른은... 첫 서약자였다.' },
    { speaker: '세렌', text: '불꽃을 지키려 기억을 태웠군.' },
    { speaker: '미라', text: '그분도, 우리를 지키려 한 걸까요.' },
    { speaker: '카엘', text: '수고하신 건 확실하지.' },
    { speaker: '카일런', text: '선택은 마지막 왕좌에서.' },
  ] },
  { id: 'talk13', zone: 4, minZone: 4, lines: [
    { speaker: '보린', text: '오늘은 그냥, 쉬자.' },
    { speaker: '카엘', text: '그래, 돈도 술도 내일.' },
    { speaker: '세렌', text: '별만은 보자.' },
    { speaker: '미라', text: '함께 자면... 덜 외롭습니다.' },
    { speaker: '세렌', text: '서약의 불씨가 꺼지지 않게.' },
    { speaker: '카일런', text: '모두, 잘 주무르십시오.' },
  ] },
  { id: 'talk14', minZone: 0, lines: [
    { speaker: '보린', text: '서약의 길은 아직 멀다.' },
    { speaker: '카일런', text: '그러니 오늘도 전진이다.' },
    { speaker: '카엘', text: '배는 먼저 채워야지, 형들아.' },
    { speaker: '보린', text: '돈보다 의리가 먼저다.' },
    { speaker: '세렌', text: '기억은 불꽃처럼 꺼지지 않게.' },
  ] },
  { id: 'talk15', minZone: 2, needs: ['seren', 'borin', 'kael', 'mira'], lines: [
    { speaker: '카일런', text: '잠깐, 다들 뭘 잃었어요? 그리고 무서워요?' },
    { speaker: '보린', text: '나는 내 조카 집을 잃었지. 무서움? 웃기는.' },
    { speaker: '카엘', text: '난 집이 없어. 무섭긴, 배고픈 게 더 무서워.' },
    { speaker: '미라', text: '스승님의…, 마지막 말이 기억이 안 나서 무서워요.' },
    { speaker: '세렌', text: '저는… 기억을 잃은 게 두렵습니다. 모두의.' },
    { speaker: '카일런', text: '그래도 같이 가요. 무서워도, 같이요.' },
  ] },
  { id: 'talk16', minZone: 1, needs: ['kael'], lines: [
    { speaker: '카일런', text: '카엘, 오늘 밤은 같이 먹어요.' },
    { speaker: '카엘', text: '휴, 드디어 나도 밥 얻어먹네. 반갑다.' },
    { speaker: '카일런', text: '저번에 제가 빚진 거, 다 갚을게요.' },
    { speaker: '카엘', text: '그래, 그 빚은 평생 갚아도 모자라.' },
    { speaker: '카일런', text: '그래서 더 같이 먹읍시다. 말랑말랑하게.' },
  ] },
  { id: 'talk17', minZone: 1, needs: ['borin'], lines: [
    { speaker: '보린', text: '망치 잡는 법, 가르쳐 줄까, 꼬마 기사?' },
    { speaker: '카일런', text: '네! 잘 들어볼게요, 보린님.' },
    { speaker: '보린', text: '손목 펴고, 어깨로 내려치면 된다. 힘으로만!' },
    { speaker: '카일런', text: '앗, 어깨가 아프네요. 그래도 해 볼게요!' },
    { speaker: '보린', text: '그래, 엉망진창이라도 네가 쳐야 기사다!' },
  ] },
  { id: 'talk18', minZone: 2, needs: ['seren', 'mira'], lines: [
    { speaker: '미라', text: '세렌 언니, 그 불씨… 저랑 닮았어요?' },
    { speaker: '세렌', text: '미라, 불씨는 기억을 품는 빛입니다.' },
    { speaker: '미라', text: '저도…, 불씨 안에 제가 잃은 게 있어요?' },
    { speaker: '세렌', text: '잊은 게 아니라, 아직 꺼지지 않은 것입니다.' },
    { speaker: '미라', text: '그럼 저도 언니처럼 불씨를 지킬래요!' },
  ] },
  { id: 'talk19', minZone: 2, lines: [
    { speaker: '카일런', text: '브란 선배… 오늘따라 목소리가 그립네요.' },
    { speaker: '보린', text: '그 노기사, 네 앞에서 웃던 얼굴 잊지 마라.' },
    { speaker: '카일런', text: '방패 들고 앞에 서면, 선배가 웃을 것 같아요.' },
    { speaker: '세렌', text: '브란 님의 웃음은, 불씨처럼 오래 남을 겁니다.' },
    { speaker: '카일런', text: '선배, 제가 잘할게요. 꼭, 잘할게요.' },
  ] },
  { id: 'talk20', minZone: 1, needs: ['kael'], lines: [
    { speaker: '카엘', text: '돈 얘기, 오랜만이지? 지갑은 어디?' },
    { speaker: '카일런', text: '카엘, 또 제 지갑부터 찾나요?' },
    { speaker: '카엘', text: '돈은 없으면 무섭고, 있으면 덜 무서워.' },
    { speaker: '카일런', text: '그래도 제 지갑은… 두 손으로 지켜요.' },
    { speaker: '카엘', text: '하하, 그래. 그럼 다음 밥값은 내가!' },
  ] },
];

export function pickCampTalk(a, b, c) {
  let zoneIndex, rng, partyIds;
  let rngOnly = false;
  if (typeof a === 'function') {
    rng = a;
    rngOnly = true;
  } else {
    zoneIndex = a;
    rng = b;
    partyIds = c;
  }
  rng = rng || Math.random;

  // rng-only callers have no zone/party context: keep the original
  // first-14 pool so legacy outcomes (0 -> talk1, 0.999 -> talk14) hold.
  // Zone-aware callers see the full pool, including talk15..talk20.
  let pool = rngOnly ? CAMP_TALKS.slice(0, 14) : CAMP_TALKS;
  if (partyIds) {
    const eligible = CAMP_TALKS.filter(
      (t) => !t.needs || t.needs.every((n) => partyIds.includes(n))
    );
    pool = eligible.length ? eligible : CAMP_TALKS.filter((t) => !t.needs);
  }

  if (zoneIndex != null) {
    const byMin = pool.filter((t) => (t.minZone ?? 0) <= zoneIndex);
    if (byMin.length) pool = byMin;
  }

  if (!pool.length) pool = CAMP_TALKS;
  let index = Math.floor(rng() * pool.length);
  if (index > pool.length - 1) index = pool.length - 1;
  if (index < 0) index = 0;
  return pool[index] ?? pool[0];
}

export default CAMP_TALKS;

export { NAMES };
