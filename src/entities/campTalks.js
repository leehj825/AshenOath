// 야영 대화 데이터 (pure, no imports) — 14개 대화, zone/minZone 필터링
// needs: [charIds]가 있으면 그 인물이 파티에 있어야 eligible

const NAMES = ['카일런', '브란', '세렌', '보린', '카엘', '미라'];

export const CAMP_TALKS = [
  { id: 'talk1', minZone: 0, needs: ['bran'], lines: [
    { speaker: '카일런', text: '브란 님, 아직 손이 떨려요.' },
    { speaker: '브란', text: '떨리는 건 살아 있다는 증거다.' },
    { speaker: '카일런', text: '브란 님도 무서운 적이 있었어요?' },
    { speaker: '브란', text: '있었지. 지금도 가끔 그렇다.' },
    { speaker: '브란', text: '그래도 발은 앞으로 가더구나.' },
  ] },
  { id: 'talk2', minZone: 0, needs: ['seren', 'bran'], lines: [
    { speaker: '세렌', text: '서약에는 대가가 따릅니다.' },
    { speaker: '카일런', text: '어떤 대가예요?' },
    { speaker: '세렌', text: '기억입니다. 소중한 것부터 흐려집니다.' },
    { speaker: '브란', text: '그래서 나는 밤마다 이름을 외운다.' },
    { speaker: '카일런', text: '저도 외울게요. 브란 님 이름부터요.' },
  ] },
  { id: 'talk3', minZone: 1, needs: ['bran', 'borin'], lines: [
    { speaker: '보린', text: '브란, 그 방패 아직도 닦냐?' },
    { speaker: '브란', text: '네놈 망치보단 깨끗하다.' },
    { speaker: '보린', text: '하! 입은 여전하구만.' },
    { speaker: '카일런', text: '두 분은 오래 알고 지내셨어요?' },
    { speaker: '브란', text: '쓸데없이 오래. 입씨름은 안 잊는다.' },
  ] },
  { id: 'talk4', minZone: 1, needs: ['kael', 'borin'], lines: [
    { speaker: '카엘', text: '보린, 그 술 한 모금만 나눠 줘.' },
    { speaker: '보린', text: '이건 내 거다, 도둑놈아.' },
    { speaker: '카엘', text: '나눠 마시는 게 미덕이잖아.' },
    { speaker: '보린', text: '네 미덕은 꼭 내 주머니로 들어오더라.' },
    { speaker: '카엘', text: '그건 칭찬으로 들을게.' },
  ] },
  { id: 'talk5', minZone: 1, needs: ['kael'], lines: [
    { speaker: '카일런', text: '카엘은 왜 늘 돈 얘기만 해요?' },
    { speaker: '카엘', text: '돈은 약속을 안 하거든. 사람은 하고.' },
    { speaker: '카일런', text: '약속을 어긴 사람이 있었어요?' },
    { speaker: '카엘', text: '날 먹여 주던 마을이 안개에 사라졌지.' },
    { speaker: '카엘', text: '그래서 정 주기 싫어. 너는 어렵네.' },
  ] },
  { id: 'talk6', minZone: 2, needs: ['mira'], lines: [
    { speaker: '미라', text: '어릴 때 엄마가 별 노래를 불러 줬어요.' },
    { speaker: '카일런', text: '어떤 노래예요?' },
    { speaker: '미라', text: '가사는 잊었어요. 곡조만 남았죠.' },
    { speaker: '카일런', text: '곡조만이라도 들려주세요.' },
    { speaker: '미라', text: '...나중에요. 지금은 목이 메어서요.' },
  ] },
  { id: 'talk7', minZone: 2, needs: ['mira', 'seren'], lines: [
    { speaker: '미라', text: '세렌, 서약은 정말 기억을 먹나요?' },
    { speaker: '세렌', text: '먹습니다. 하지만 전부는 아닙니다.' },
    { speaker: '미라', text: '남는 건 뭐예요?' },
    { speaker: '세렌', text: '기억하려는 마음입니다.' },
    { speaker: '미라', text: '그럼 저는 계속 적어 둘래요.' },
  ] },
  { id: 'talk8', minZone: 2, needs: ['mira'], lines: [
    { speaker: '미라', text: '오르넬 스승님이 첫 마법을 가르쳐 주셨어요.' },
    { speaker: '카일런', text: '어떤 마법이었어요?' },
    { speaker: '미라', text: '작은 불빛이요. 겁먹은 저를 위해서요.' },
    { speaker: '카일런', text: '저한테도 보여 주세요.' },
    { speaker: '미라', text: '네! 오, 오늘은 손이 안 떨리면요!' },
  ] },
  { id: 'talk9', minZone: 1, needs: ['borin'], lines: [
    { speaker: '보린', text: '꼬마 기사, 망치 잡는 법 가르쳐 줄까?' },
    { speaker: '카일런', text: '네, 부탁드려요!' },
    { speaker: '보린', text: '손목은 펴고, 어깨로 내려쳐라.' },
    { speaker: '카일런', text: '으, 어깨가 아파요. 그래도 해 볼게요.' },
    { speaker: '보린', text: '그래, 엉망이어도 네가 쳐야 기사다.' },
  ] },
  { id: 'talk10', minZone: 2, needs: ['seren', 'borin'], lines: [
    { speaker: '카일런', text: '방패를 들 때마다 브란 님이 떠올라요.' },
    { speaker: '보린', text: '그 영감, 끝까지 앞에 서더구만.' },
    { speaker: '세렌', text: '그분의 이름은 제가 기록해 두었습니다.' },
    { speaker: '카일런', text: '저도 앞에 서 볼게요. 무서워도요.' },
  ] },
  { id: 'talk11', minZone: 3, needs: ['borin', 'mira'], lines: [
    { speaker: '보린', text: '내 첫 망치도 이 모루에서 쥐었지.' },
    { speaker: '미라', text: '모루가 남아 있어서 다행이에요.' },
    { speaker: '보린', text: '다 타도 모루는 안 타더구만.' },
    { speaker: '카일런', text: '다시 세우실 때 저도 도울게요.' },
    { speaker: '보린', text: '좋다. 첫 못은 네가 박아라.' },
  ] },
  { id: 'talk12', minZone: 3, needs: ['borin', 'mira'], lines: [
    { speaker: '카일런', text: '기억 한 자리가 계속 비어 있어요.' },
    { speaker: '미라', text: '누구인지 아직 모르세요?' },
    { speaker: '카일런', text: '얼굴이 없어요. 그래서 더 아파요.' },
    { speaker: '보린', text: '얼굴은 몰라도 아픈 건 진짜다.' },
    { speaker: '카일런', text: '그러니까 꼭 찾아야 해요.' },
  ] },
  { id: 'talk13', minZone: 4, needs: ['borin', 'mira'], lines: [
    { speaker: '미라', text: '하이른도 처음엔 우리 같았을까요?' },
    { speaker: '보린', text: '그랬겠지. 지키다 지친 거다.' },
    { speaker: '카일런', text: '저는 지쳐도 놓지 않을래요.' },
    { speaker: '보린', text: '그 말, 끝까지 지켜 보자.' },
  ] },
  { id: 'talk14', minZone: 0, lines: [
    { speaker: '카일런', text: '불씨가 아직 따뜻하네요.' },
    { speaker: '카일런', text: '오늘 있었던 일을 하나씩 떠올려 볼게요.' },
    { speaker: '카일런', text: '잊기 전에 이름이랑 얼굴이랑 목소리를요.' },
    { speaker: '카일런', text: '내일도 이 불 앞에서 기억하고 싶어요.' },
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
  // Zone-aware callers see the full pool, filtered by zone and party.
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
