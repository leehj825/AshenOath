// 불씨 요새 권역 대사 데이터: intro, 일반전투 2회, 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '불씨 요새. 검은 연기 기둥이 하늘로 솟았다.' },
  { speaker: '보린', text: '저 연기 밑이 내 대장간이다.' },
  { speaker: '카일런', text: '등불 없이는 불씨를 얼마나 들 수 있어요?' },
  { speaker: '미라', text: '맨손으로는 사흘이에요. 그 뒤엔 꺼지거나, 카일런의 기억을 더 먹어요.' },
  { speaker: '보린', text: '그럼 이틀 안에 모루까지 간다. 내가 만든 것 중 제일 좋은 등불을 만들어 주마.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '요새의 병사들은 잿빛이 된 뒤에도 성벽을 지키고 있었다.' },
  { speaker: '보린', text: '저놈들 방패, 내가 두드린 거다.' },
  { speaker: '카일런', text: '괜찮으세요?' },
  { speaker: '보린', text: '안 괜찮아. 그래도 내가 만든 건 약한 데도 내가 알지. 옆구리를 노려.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '대장간에서 쇳소리가 났다. 잿빛 사제들이 모루를 부수려 하고 있었다.' },
  { speaker: '보린', text: '남의 모루에 손대지 마라!' },
  { speaker: '카일런', text: '이번엔 제가 정할게요. 보린 씨는 모루를 지키고, 미라는 문 뒤에서 영창해요.' },
  { speaker: '미라', text: '네! 카일런이 정한 거니까요!' },
]);

const postBattle1 = L([
  { speaker: '보린', text: '저 녀석은 술값을 떼먹었고, 저 녀석은 딸이 셋이었지.' },
  { speaker: '카일런', text: '이름을 말해 주세요. 나중에 같이 새겨요.' },
  { speaker: '보린', text: '...너, 말하는 게 제법 어른 같아졌다.' },
  { speaker: '내레이션', text: '그날 저녁, 비둘기 한 마리가 야영지에 내려앉았다. 다리에 묶인 쪽지는 서툰 글씨였다.', if: 'kael_away' },
  { speaker: '카일런', text: '"마흔 중에 서른은 찾았어. 안개가 피난촌 코앞까지 왔다. 오지 마. 바쁜 거 알아. 카엘."', if: 'kael_away' },
  { speaker: '미라', text: '오지 말라는데... 글씨가 떨려요.', if: 'kael_away' },
  { speaker: '보린', text: '대장간으로 가기 전이면 들를 수 있다. 어쩔 테냐?', if: 'kael_away' },
  { speaker: '카일런', text: '지도에 표시해 둘게요. 갈지는 제가 정할게요.', if: 'kael_away' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '보린은 밤새 망치를 두드렸다. 새벽에 새 등불이 나왔다.' },
  { speaker: '보린', text: '신기하군. 어머니 국 맛은 몰라도, 망치질은 손이 안 잊었어.' },
  { speaker: '내레이션', text: '모루 밑의 비밀 칸에서 낡은 칼집과 봉한 편지가 나왔다.' },
  { speaker: '보린', text: '브란이 맡긴 거다. "내가 못 돌아오면 꼬마에게 주라"고 했지.' },
  { speaker: '카일런', text: '"리나. 네 아들은 내가 지키겠다. 네가 지어 준 이름으로 끝까지 부르겠다."' },
  { speaker: '카일런', text: '리나... 읽었는데, 이름이 자꾸 흩어져요.' },
  { speaker: '미라', text: '제가 적어 둘게요. 흩어지면 또 읽어 드릴게요. 몇 번이든.' },
  { speaker: '카일런', text: '아들이면, 제 어머니네요. 얼굴도 모르는데, 아파요.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '북문 앞에 잿빛 기사가 서 있었다. 곁에는 검게 물든 사제복의 세렌이 있었다.' },
  { speaker: '카일런', text: '그 문장... 브란 님과 같은 기사단이에요.' },
  { speaker: '카스파르', text: '브란의 옛 단장, 카스파르일세. 그 방패를 든 걸 보니 녀석은 갔군.' },
  { speaker: '카일런', text: '왜 안개 편에 선 거예요?' },
  { speaker: '카스파르', text: '서약을 일곱 번 했네. 매번 누군가를 구하려고. 이제 남은 건 "문을 지켜라" 하나뿐이야.' },
  { speaker: '세렌', text: '카일런, 불씨를 주세요. 싸우고 싶지 않아요.' },
  { speaker: '카일런', text: '저도요. 그래도 못 드려요. 노아를 태운 불에 노아를 빌 수는 없어요.' },
]);

const bossDefeat = L([
  { speaker: '카스파르', text: '졌군. 이제 문을 안 지켜도 되겠어.' },
  { speaker: '카스파르', text: '아이야, 왕을 미워하지는 말게. 그도 나처럼 하나만 남은 사람일세.' },
  { speaker: '카스파르', text: '브란을 만나면... 아, 내가 만나러 가는군.' },
  { speaker: '카일런', text: '자랑스러운 제자를 두셨다고 전해 주세요. 스승님의 단장님이니까요.' },
]);

export const ZONE4 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE4;
