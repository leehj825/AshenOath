// 잿들판 권역 대사 데이터: intro, 일반전투 2회, 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '잿들판. 불탄 농가 너머로 안개의 벽이 보였다. 사흘이면 이곳까지 덮친다.' },
  { speaker: '브란', text: '왕좌는 북쪽이지만, 먼저 할 일이 있다. 저 사람들을 강 건너로 보내야 해.' },
  { speaker: '카일런', text: '불씨를 먼저 옮겨야 하는 거 아니에요?' },
  { speaker: '브란', text: '불꽃은 사람을 지키라고 있는 거다. 순서를 헷갈리지 마라.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '헛간 문 앞에 고블린과 잿빛 늑대가 모여 있었다. 안에서 아이 울음소리가 났다.' },
  { speaker: '카일런', text: '손이 떨려요. 진짜 싸움은 처음이에요.' },
  { speaker: '브란', text: '검보다 발이 먼저다. 내 왼쪽 한 걸음 뒤에 서라.' },
  { speaker: '세렌', text: '궁수가 있어요. 다치면 바로 말해 주세요.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '나룻배는 한 번에 여덟 명밖에 태우지 못했다.' },
  { speaker: '브란', text: '배가 다 건널 때까지 여기서 막는다. 이기려 들지 말고, 버텨라.' },
  { speaker: '카일런', text: '얼마나요?' },
  { speaker: '브란', text: '마지막 배가 뜰 때까지.' },
]);

const postBattle1 = L([
  { speaker: '피난민 소년', text: '형! 문 열렸어!' },
  { speaker: '카일런', text: '이제 괜찮아. 어른들은 어디 계셔?' },
  { speaker: '피난민 소년', text: '엄마는 나루에 갔어. 아빠는 소를 찾으러 갔는데 안 왔어.' },
  { speaker: '피난민 소년', text: '우리 아빠 이름은 도만이야. 보면 말해 줘. 내가 기다린다고.' },
  { speaker: '카일런', text: '도만 아저씨. 응, 꼭 말할게.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '마지막 배가 강 건너에 닿았다.' },
  { speaker: '카일런', text: '다 건넜어요. 제가... 지킨 건가요?' },
  { speaker: '브란', text: '지켰다. 손이 떨린 채로도 잘했어. 콜록, 콜록.' },
  { speaker: '카일런', text: '스승님, 피가...' },
  { speaker: '브란', text: '재를 좀 마셨을 뿐이다. 세렌, 못 본 걸로 해 다오.' },
  { speaker: '세렌', text: '...치료는 해 드릴게요. 숨기는 건 오래 못 갑니다.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '북쪽으로 가는 하나뿐인 다리. 잿빛 거인이 소 한 마리를 끌어안고 앉아 있었다.' },
  { speaker: '카일런', text: '스승님, 저 사람... 농부 허리띠를 차고 있어요.' },
  { speaker: '브란', text: '안개를 오래 마시면 저렇게 된다.' },
  { speaker: '도만', text: '소... 찾았다... 아들한테... 가야...' },
  { speaker: '카일런', text: '도만 아저씨? 아들이 기다려요. 나루 건너에서요!' },
  { speaker: '도만', text: '안 돼... 못 지나가... 못 지나간다!' },
  { speaker: '세렌', text: '이제 말이 닿지 않아요. 쉬게 해 드려야 해요.' },
]);

const bossDefeat = L([
  { speaker: '도만', text: '아이는... 건넜나...' },
  { speaker: '카일런', text: '건넜어요. 무사해요.' },
  { speaker: '내레이션', text: '거인은 잿빛 가루가 되어 흩어졌다. 소만 그 자리에 남았다.' },
  { speaker: '카일런', text: '아이한테 뭐라고 해야 해요?' },
  { speaker: '브란', text: '아버지가 끝까지 아들 걱정을 했다고 해라. 사실이니까.' },
  { speaker: '카일런', text: '안개를 멈추면, 이런 사람이 더는 안 생기는 거죠?' },
  { speaker: '브란', text: '...그렇게 믿고 가는 거다.' },
]);

export const ZONE1 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE1;
