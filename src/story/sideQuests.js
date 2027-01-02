// 외전: 조건이 맞으면 월드맵에 "!" 표시로 뜨는 선택 전투 (순수)
import { villageQuestOpen } from '../core/partyFlow.js';

const inParty = (c, charId) => !!c.party?.some((m) => m.charId === charId);
const done = (c, id) => !!c.flags?.quests?.[id];
const say = (speaker, text) => ({ speaker, text });
const tell = (text) => say('내레이션', text);

// spot: 섬을 위에서 본 1200px 좌표. level: 스토리 전투 번호(적 레벨·강도의 기준). scale: 그 강도에 곱하는 값.
// enemy: 적 구성을 빌려 올 스토리 전투. theme: 전장 모습의 권역. reward: 이기면 받는 물건.
export const SIDE_QUESTS = Object.freeze([
  {
    id: 'village',
    title: '느티말 방어전',
    ask: '느티말 피난촌을 도우러 갈까? (보린의 대장간으로 가기 전까지만 갈 수 있다)',
    open: villageQuestOpen,
    spot: [250, 935], level: 9, scale: 1.4, enemy: { zoneIndex: 3, nodeIndex: 2 }, theme: 0,
    objective: { type: 'survive', turns: 7 },
    intro: [
      tell('느티말 피난촌. 울타리 너머로 잿빛 군세가 밀려오고 있었다.'),
      say('카엘', '...오지 말라고 했잖아.'),
      say('카일런', '읽었어요. 그래도 왔어요.'),
      say('카엘', '마지막 수레가 강을 건널 때까지만 버티면 돼. 가자.'),
    ],
    lost: '울타리를 지키지 못했다. 다시 갈 수 있다.',
  },
  {
    id: 'noah',
    title: '세렌의 부탁',
    ask: '세렌의 부탁을 들어줄까? (불씨 요새로 가기 전까지만 갈 수 있다)',
    open: (c) => c.zoneIndex === 2 && !c.finished && inParty(c, 'seren') && !done(c, 'noah'),
    spot: [560, 470], level: 6, scale: 0.85, enemy: { zoneIndex: 2, nodeIndex: 1 }, theme: 1,
    objective: { type: 'rout' },
    reward: 'c_warden_pendant',
    intro: [
      say('세렌', '카일런, 부탁 하나 해도 돼요? 이 근처에 안개를 피해 온 아이들의 거처가 있었대요.'),
      say('카일런', '노아를 찾는 거예요?'),
      say('세렌', '얼굴은 몰라도, 물건은 알아볼지 모르잖아요.'),
      tell('무너진 거처에는 이미 괴물들이 자리를 잡고 있었다.'),
    ],
    win: [
      tell('벽 아래에 나무를 깎아 만든 작은 말이 남아 있었다. 배에 서툰 글씨로 "노아".'),
      say('세렌', '이거... 제가 깎아 줬어요. 손을 베었던 건 기억나요.'),
      say('세렌', '그 애가 웃었는지 울었는지... 얼굴만 없어요.'),
      say('카일런', '그래도 이름은 여기 있어요.'),
      say('세렌', '맡아 줄래요? 제가 들고 있으면 자꾸 다른 걸 바치고 싶어질 것 같아요.'),
    ],
    lost: '거처에 닿지 못했다. 다시 갈 수 있다.',
  },
  {
    id: 'mira',
    title: '찢긴 기록',
    ask: '오르넬의 찢긴 기록을 찾으러 갈까?',
    open: (c) => (c.zoneIndex >= 3 || c.finished) && inParty(c, 'mira') && !done(c, 'mira'),
    spot: [790, 450], level: 9, scale: 1, enemy: { zoneIndex: 2, nodeIndex: 1 }, theme: 2,
    objective: { type: 'commander' },
    reward: 'c_oath_ring',
    intro: [
      say('미라', '스승님이 말한 찢긴 장이에요. 이 근처에서 누가 가지고 있어요.'),
      tell('지팡이를 든 사령술사가 낡은 종이 묶음을 품고 있었다.'),
      say('미라', '저 사람만 쓰러뜨리면 돼요. 종이는 태우지 마세요!'),
    ],
    win: [
      say('미라', '"백오십 년 전 겨울, 불꽃이 꺼져 갔다. 왕은 자기 기억부터 넣었다."'),
      say('미라', '"남은 것이 없자, 백성의 기억을 넣었다."'),
      say('카일런', '처음엔 자기 걸 태운 거네요.'),
      say('미라', '마지막에 스승님 글씨가 있어요. "미라야, 기록해라. 태워지지 않게."'),
      say('미라', '네. 제가 쓸게요. 전부.'),
    ],
    lost: '기록을 되찾지 못했다. 다시 갈 수 있다.',
  },
  {
    id: 'borin',
    title: '어머니의 솥',
    ask: '보린의 옛집에 들를까?',
    open: (c) => (c.zoneIndex >= 4 || c.finished) && inParty(c, 'borin') && !done(c, 'borin'),
    spot: [600, 960], level: 12, scale: 1.75, enemy: { zoneIndex: 3, nodeIndex: 2 }, theme: 3,
    objective: { type: 'survive', turns: 6 },
    reward: 'w_oath_blade',
    intro: [
      tell('요새 아랫마을. 타다 만 집터에 검은 가마솥 하나가 묻혀 있었다.'),
      say('보린', '우리 집이다. 국 맛은 잊었는데 저 솥은 알아보겠구나.'),
      tell('잿빛 병사들이 솥의 쇠를 녹이려 몰려왔다.'),
      say('보린', '저건 못 준다. 내가 파낼 동안만 막아 다오.'),
    ],
    win: [
      say('보린', '솥 바닥에 뭐라고 새겨져 있구나.'),
      say('미라', '"감자부터 볶고, 소금은 나중에."'),
      say('보린', '...감자부터.'),
      say('보린', '맛은 안 떠올라. 그래도 끓일 수는 있겠어.'),
      say('카일런', '그럼 오늘 저녁은 보린 씨 국이네요.'),
      say('보린', '맛없다고 하기만 해 봐라.'),
    ],
    lost: '솥을 꺼내지 못했다. 다시 갈 수 있다.',
  },
].map(Object.freeze));

export const getQuest = (id) => SIDE_QUESTS.find((q) => q.id === id);
export const openQuests = (campaign) => (campaign.endless ? [] : SIDE_QUESTS.filter((q) => q.open(campaign)));
